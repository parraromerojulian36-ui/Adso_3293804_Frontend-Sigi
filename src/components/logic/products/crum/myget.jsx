import { useEffect, useState } from 'react';

export function ListaProductos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const obtenerProductos = async () => {
      try {
        const respuesta = await fetch('http://127.0.0.1:8000/api/Productos/');

        if (!respuesta.ok) {
          throw new Error(`Error HTTP: ${respuesta.status}`);
        }

        const datos = await respuesta.json();
        setProductos(datos);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    obtenerProductos();
  }, []);

  if (cargando) return <p>Cargando productos...</p>;
  if (error) return <p>Hubo un error: {error}</p>;

  return (
    <div>
      <h1>Catálogo de Productos</h1>

      <ul>
        {productos.map((producto) => (
          <li key={producto.id}>
            <h3>
              #{producto.id} - {producto.nombre} (SKU: {producto.codigo_sku})
            </h3>

            {producto.imagen ? (
              <img
                src={producto.imagen}
                alt={producto.nombre}
                width="100"
              />
            ) : (
              <p><em>Sin imagen disponible</em></p>
            )}

            <p><strong>Categoría:</strong> {producto.categoria}</p>
            <p><strong>Precio:</strong> ${producto.precio_venta}</p>
            <p><strong>Proveedor:</strong> {producto.proveedor_nombre || 'No asignado'}</p>
            <p>{producto.descripcion || 'Sin descripción'}</p>
            <hr />
          </li>
        ))}
      </ul>
    </div>
  );
}