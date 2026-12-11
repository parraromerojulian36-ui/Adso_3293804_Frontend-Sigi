import { useEffect, useState } from 'react';

export function EditarProducto({ id = 1 }) {
  const [productoId, setProductoId] = useState(id);
  const [formData, setFormData] = useState({
    codigo_sku: '',
    nombre: '',
    categoria: '',
    precio_venta: '',
    descripcion: '',
    imagen: ''
  });

  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [respuesta, setRespuesta] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!productoId) return;

    const cargarProducto = async () => {
      setCargando(true);
      setError(null);
      setRespuesta(null);

      try {
        const res = await fetch(`http://127.0.0.1:8000/api/Productos/${productoId}/`);

        if (!res.ok) {
          throw new Error(`No se encontró el producto #${productoId} (HTTP ${res.status})`);
        }

        const datos = await res.json();
        setFormData({
          codigo_sku: datos.codigo_sku || '',
          nombre: datos.nombre || '',
          categoria: datos.categoria || '',
          precio_venta: datos.precio_venta || '',
          descripcion: datos.descripcion || '',
          imagen: datos.imagen || ''
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    cargarProducto();
  }, [productoId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    setRespuesta(null);

    const payload = {
      ...formData,
      precio_venta: parseFloat(formData.precio_venta) || 0,
      imagen: formData.imagen.trim() === '' ? null : formData.imagen,
    };

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/Productos/${productoId}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(JSON.stringify(data));
      }

      setRespuesta(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div>
      <h2>Editar Producto (PUT)</h2>

      <div>
        <label>
          ID del producto a editar:{' '}
          <input
            type="number"
            min="1"
            value={productoId}
            onChange={(e) => setProductoId(e.target.value)}
          />
        </label>
      </div>

      {cargando && <p>Cargando producto #{productoId}...</p>}

      <form onSubmit={handleSubmit}>
        <div>
          <label>Código SKU:</label>
          <input
            type="text"
            name="codigo_sku"
            value={formData.codigo_sku}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>Nombre:</label>
          <input
            type="text"
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>Categoría:</label>
          <input
            type="text"
            name="categoria"
            value={formData.categoria}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>Precio de venta:</label>
          <input
            type="number"
            step="0.01"
            name="precio_venta"
            value={formData.precio_venta}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>Descripción:</label>
          <textarea
            name="descripcion"
            value={formData.descripcion}
            onChange={handleChange}
            rows="3"
          />
        </div>

        <div>
          <label>URL de la imagen (opcional):</label>
          <input
            type="url"
            name="imagen"
            value={formData.imagen}
            onChange={handleChange}
            placeholder="https://..."
          />
        </div>

        <button type="submit" disabled={guardando || cargando}>
          {guardando ? 'Actualizando...' : 'Guardar Cambios (PUT)'}
        </button>
      </form>

      {error && (
        <div>
          <strong>Error:</strong> {error}
        </div>
      )}

      {respuesta && (
        <div>
          <h4>¡Producto actualizado con éxito!</h4>
          <pre>{JSON.stringify(respuesta, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}