import { useEffect, useMemo, useState } from 'react';
import './Panel.css';

const API_PRODUCTOS = 'http://127.0.0.1:8000/api/Productos/';
const API_VENTAS = 'http://127.0.0.1:8000/api/Ventas/';

export default function PanelInicio({ sesion, onNavegar }) {
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [cargando, setCargando] = useState(true);

  // Filtros de periodos (Ventas Diarias y Evolución Mensual)
  const [periodo1, setPeriodo1] = useState('2026-10');
  const [periodo2, setPeriodo2] = useState('2026-11');
  const [periodo3, setPeriodo3] = useState('2026-12');

  // Filtros de fecha (Productos Más Vendidos)
  const [fechaInicial, setFechaInicial] = useState('2026-12-01');
  const [fechaFinal, setFechaFinal] = useState('2026-12-31');

  useEffect(() => {
    const cargarDatosDashboard = async () => {
      setCargando(true);
      try {
        const [resProd, resVent] = await Promise.all([
          fetch(API_PRODUCTOS, { headers: { Accept: 'application/json' } }),
          fetch(API_VENTAS, { headers: { Accept: 'application/json' } }),
        ]);

        if (resProd.ok) setProductos(await resProd.json());
        if (resVent.ok) setVentas(await resVent.json());
      } catch (err) {
        console.error('Error al cargar indicadores del panel:', err);
      } finally {
        setCargando(false);
      }
    };

    cargarDatosDashboard();
  }, []);

  const formatearCOP = (valor) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(valor || 0);

  // 1. Cálculos de los 4 KPIs superiores
  const metricas = useMemo(() => {
    const valorInventario = productos.reduce((acc, p) => {
      const precio = parseFloat(p.precio_venta || 0);
      const stock = p.stock_actual !== undefined ? Number(p.stock_actual) : 1;
      return acc + precio * stock;
    }, 0);

    const productosAlerta = productos.filter(
      (p) => p.stock_actual !== undefined && Number(p.stock_actual) <= 15
    );

    const ventasMes = ventas
      .filter((v) => (v.fecha_venta || '').startsWith(periodo3))
      .reduce((acc, v) => acc + parseFloat(v.total || 0), 0);

    const transaccionesMes = ventas.filter((v) =>
      (v.fecha_venta || '').startsWith(periodo3)
    ).length;

    const ultimoProducto = productos[productos.length - 1];

    return {
      valorInventario,
      totalProductos: productos.length,
      alertasCount: productosAlerta.length,
      ventasMes,
      transaccionesMes,
      ultimoMovimiento: ultimoProducto
        ? `Catálogo: ${ultimoProducto.nombre}`
        : 'Sin movimientos recientes',
    };
  }, [productos, ventas, periodo3]);

  // 2. Datos para la gráfica de barras y tabla de últimas ventas
  const datosVentasPeriodo = useMemo(() => {
    const ventasFiltradas = ventas.filter((v) => {
      const fecha = v.fecha_venta || '';
      return (
        fecha.startsWith(periodo1) ||
        fecha.startsWith(periodo2) ||
        fecha.startsWith(periodo3)
      );
    });

    const totalPeriodo = ventasFiltradas.reduce(
      (acc, v) => acc + parseFloat(v.total || 0),
      0
    );

    // Barras visuales (usa datos reales si existen o valores de muestra si aún no hay ventas)
    const barras =
      ventasFiltradas.length > 0
        ? ventasFiltradas.slice(-14).map((v) => ({
            id: v.id,
            valor: parseFloat(v.total || 0),
          }))
        : [28, 35, 62, 24, 30, 48, 36, 22, 18, 66, 52, 40, 20, 16, 42, 46, 28, 38, 60, 88, 45].map(
            (val, idx) => ({ id: idx, valor: val })
          );

    const maxBarra = Math.max(...barras.map((b) => b.valor), 1);

    return {
      totalPeriodo,
      barras: barras.map((b) => ({
        ...b,
        alturaPct: Math.max(12, Math.round((b.valor / maxBarra) * 100)),
      })),
      ultimasFacturas: ventasFiltradas.slice(-3).reverse(),
      esMuestra: ventasFiltradas.length === 0,
    };
  }, [ventas, periodo1, periodo2, periodo3]);

  // 3. Ranking de Productos Más Vendidos (Top Insumos)
  const topProductos = useMemo(() => {
    const ventasRango = ventas.filter((v) => {
      const f = (v.fecha_venta || '').slice(0, 10);
      if (!f) return false;
      return (!fechaInicial || f >= fechaInicial) && (!fechaFinal || f <= fechaFinal);
    });

    const conteo = {};
    ventasRango.forEach((venta) => {
      (venta.detalles || []).forEach((det) => {
        const key = det.producto || det.producto_nombre;
        const prodInfo = productos.find((p) => p.id === det.producto);
        if (!conteo[key]) {
          conteo[key] = {
            id: key,
            nombre: det.producto_nombre || prodInfo?.nombre || `Producto #${key}`,
            imagen: prodInfo?.imagen || null,
            unidades: 0,
            total: 0,
          };
        }
        conteo[key].unidades += Number(det.cantidad || 0);
        conteo[key].total += parseFloat(det.subtotal || 0);
      });
    });

    const lista = Object.values(conteo).sort((a, b) => b.unidades - a.unidades);
    const maxUds = lista[0]?.unidades || 1;

    return lista.slice(0, 4).map((item) => ({
      ...item,
      porcentaje: Math.round((item.unidades / maxUds) * 100),
    }));
  }, [ventas, productos, fechaInicial, fechaFinal]);

  // 4. Progreso de configuración de licencia
  const pasosConfig = [
    { label: 'Registro Empresa', hecho: Boolean(sesion?.razon_social) },
    { label: 'Creación de Usuarios', hecho: Boolean(sesion?.usuario) },
    { label: 'Carga de Inventario Inicial', hecho: productos.length > 0 },
    { label: 'Primer Registro de Venta', hecho: ventas.length > 0 },
    { label: 'Asignación de Bodegas', hecho: false },
    { label: 'Parametrización Tributaria', hecho: false },
    { label: 'Facturación Electrónica', hecho: false },
  ];
  const completados = pasosConfig.filter((p) => p.hecho).length;
  const porcentajeLicencia = Math.round((completados / pasosConfig.length) * 100);
  const proximoPaso = pasosConfig.find((p) => !p.hecho)?.label || 'Configuración completa';

  return (
    <main className="panel-main">
      {/* ENCABEZADO DE BIENVENIDA */}
      <div className="panel-hero">
        <span className="panel-pill-top">SOFTWARE AGRÍCOLA • SIGI AGRO</span>
        <h1>
          Bienvenido al Panel de Control — {sesion?.razon_social || 'TecniJesus SAS'}
        </h1>
        <p>Resumen operativo, indicadores clave y gestión de inventario en tiempo real</p>
      </div>

      {/* FILA DE 4 TARJETAS KPI */}
      <section className="panel-kpi-grid" aria-label="Indicadores principales">
        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-title">📦 Valor del Inventario</span>
            <span className="kpi-badge green">Catálogo activo</span>
          </div>
          <div className="kpi-value">
            {cargando ? '...' : formatearCOP(metricas.valorInventario)}
          </div>
          <div className="kpi-sub">{metricas.totalProductos} Productos registrados</div>
        </article>

        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-title">⚠️ Productos en Alerta</span>
            <span className={`kpi-badge ${metricas.alertasCount > 0 ? 'amber' : 'green'}`}>
              {metricas.alertasCount > 0 ? 'Atención requerida' : 'Stock óptimo'}
            </span>
          </div>
          <div className="kpi-value">{metricas.alertasCount} Productos</div>
          <div className="kpi-sub">Stock por debajo del mínimo</div>
        </article>

        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-title">🧾 Ventas del Mes</span>
            <span className="kpi-badge green">{periodo3}</span>
          </div>
          <div className="kpi-value">
            {cargando ? '...' : formatearCOP(metricas.ventasMes)}
          </div>
          <div className="kpi-sub">{metricas.transaccionesMes} transacciones completadas</div>
        </article>

        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-title">⇄ Último Movimiento</span>
          </div>
          <div className="kpi-value kpi-value-sm">{metricas.ultimoMovimiento}</div>
          <div className="kpi-sub">Sincronizado con Django API</div>
        </article>
      </section>

      {/* DOS PANELES ANALÍTICOS LADO A LADO */}
      <section className="panel-analytics-grid">
        {/* PANEL IZQUIERDO: VENTAS DIARIAS Y EVOLUCIÓN MENSUAL */}
        <div className="analytics-card">
          <div className="analytics-header">
            <div className="analytics-title">
              <span>📈</span>
              <h2>VENTAS DIARIAS Y EVOLUCIÓN MENSUAL</h2>
            </div>
            <button
              type="button"
              className="analytics-header-btn"
              onClick={() => onNavegar('ventas')}
            >
              Ver Detalle de Ventas →
            </button>
          </div>

          <div className="analytics-body">
            <div className="periodos-grid">
              <div className="filtro-campo">
                <label htmlFor="p1">PERIODO 1</label>
                <input
                  id="p1"
                  type="month"
                  value={periodo1}
                  onChange={(e) => setPeriodo1(e.target.value)}
                />
              </div>
              <div className="filtro-campo">
                <label htmlFor="p2">PERIODO 2</label>
                <input
                  id="p2"
                  type="month"
                  value={periodo2}
                  onChange={(e) => setPeriodo2(e.target.value)}
                />
              </div>
              <div className="filtro-campo">
                <label htmlFor="p3">PERIODO 3</label>
                <input
                  id="p3"
                  type="month"
                  value={periodo3}
                  onChange={(e) => setPeriodo3(e.target.value)}
                />
              </div>
            </div>

            <div className="periodo-total-row">
              <strong>{formatearCOP(datosVentasPeriodo.totalPeriodo)}</strong>
              <span>en periodos seleccionados</span>
            </div>

            {/* GRÁFICA DE BARRAS */}
            <div className="chart-bars-box" aria-label="Gráfica de ventas">
              {datosVentasPeriodo.barras.map((b, index) => (
                <div
                  key={b.id}
                  className={`chart-bar ${index % 3 === 0 ? 'dark' : 'light'}`}
                  style={{ height: `${b.alturaPct}%` }}
                  title={formatearCOP(b.valor)}
                />
              ))}
            </div>

            {/* TABLA RESUMEN DE ÚLTIMAS FACTURAS */}
            <table className="mini-ventas-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Tipo</th>
                  <th className="text-right">Precio</th>
                </tr>
              </thead>
              <tbody>
                {datosVentasPeriodo.ultimasFacturas.length > 0 ? (
                  datosVentasPeriodo.ultimasFacturas.map((v) => (
                    <tr key={v.id}>
                      <td>{(v.fecha_venta || '').slice(0, 10)}</td>
                      <td>Factura #{String(v.id).padStart(3, '0')}</td>
                      <td className="text-right">{formatearCOP(v.total)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="tabla-vacia">
                      Aún no hay facturas registradas en estos periodos.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* PANEL DERECHO: PRODUCTOS MÁS VENDIDOS */}
        <div className="analytics-card">
          <div className="analytics-header">
            <div className="analytics-title">
              <span>🏆</span>
              <h2>PRODUCTOS MÁS VENDIDOS (TOP INSUMOS)</h2>
            </div>
          </div>

          <div className="analytics-body">
            <div className="fechas-grid">
              <div className="filtro-campo">
                <label htmlFor="f-ini">FECHA INICIAL:</label>
                <input
                  id="f-ini"
                  type="date"
                  value={fechaInicial}
                  onChange={(e) => setFechaInicial(e.target.value)}
                />
              </div>
              <div className="filtro-campo">
                <label htmlFor="f-fin">FECHA FINAL:</label>
                <input
                  id="f-fin"
                  type="date"
                  value={fechaFinal}
                  onChange={(e) => setFechaFinal(e.target.value)}
                />
              </div>
            </div>

            {/* RANKING DE PRODUCTOS */}
            <div className="top-productos-list">
              {topProductos.length > 0 ? (
                topProductos.map((item) => (
                  <div key={item.id} className="top-producto-row">
                    <div className="top-prod-thumb">
                      {item.imagen ? (
                        <img src={item.imagen} alt={item.nombre} />
                      ) : (
                        <span>🌱</span>
                      )}
                    </div>

                    <div className="top-prod-info">
                      <div className="top-prod-head">
                        <strong>{item.nombre}</strong>
                        <span>{formatearCOP(item.total)}</span>
                      </div>
                      <div className="top-prod-sub">
                        <span>{item.unidades} uds vendidas</span>
                        <span className="top-prod-pct">{item.porcentaje}%</span>
                      </div>
                      <div className="top-prod-bar-bg">
                        <div
                          className="top-prod-bar-fill"
                          style={{ width: `${item.porcentaje}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="ranking-vacio">
                  <p>No hay ventas de productos en este rango de fechas.</p>
                  <small>
                    Registra una venta en el módulo <strong>Ventas</strong> para ver el ranking en vivo.
                  </small>
                </div>
              )}
            </div>

            <button
              type="button"
              className="btn-reporte-productos"
              onClick={() => onNavegar('productos')}
            >
              Ver Reporte Completo de Productos
            </button>
          </div>
        </div>
      </section>

      {/* BARRA INFERIOR: ESTADO DE CONFIGURACIÓN DE LA LICENCIA */}
      <section className="licencia-card">
        <div className="licencia-top">
          <strong>Estado de Configuración de la Licencia</strong>
          <span>
            {porcentajeLicencia}% - {completados}/{pasosConfig.length} Pasos Completados
          </span>
        </div>

        <div className="licencia-track">
          <div
            className="licencia-fill"
            style={{ width: `${porcentajeLicencia}%` }}
          />
        </div>

        <div className="licencia-bottom">
          <div className="licencia-steps">
            {pasosConfig.slice(0, 4).map((paso) => (
              <span
                key={paso.label}
                className={paso.hecho ? 'paso-ok' : 'paso-pendiente'}
              >
                {paso.hecho ? '✓' : '○'} {paso.label}
              </span>
            ))}
          </div>
          <span className="licencia-next">
            Próximo paso: <strong>{proximoPaso}</strong>
          </span>
        </div>
      </section>
    </main>
  );
}