import { useState } from 'react';

export function EliminarProducto({ id = 1 }) {
  const [productoId, setProductoId] = useState(id);
  const [eliminando, setEliminando] = useState(false);
  const [eliminadoOk, setEliminadoOk] = useState(false);
  const [error, setError] = useState(null);

  const manejarEliminacion = async () => {
    if (!productoId) return;

    setEliminando(true);
    setError(null);
    setEliminadoOk(false);

    try {
      const respuesta = await fetch(`http://127.0.0.1:8000/api/Productos/${productoId}/`, {
        method: 'DELETE',
      });

      if (!respuesta.ok) {
        throw new Error(`Error HTTP: ${respuesta.status}`);
      }

      setEliminadoOk(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div>
      <h2>Eliminar Producto</h2>

      <label>
        ID del producto a eliminar:{' '}
        <input
          type="number"
          min="1"
          value={productoId}
          onChange={(e) => setProductoId(e.target.value)}
        />
      </label>

      <button onClick={manejarEliminacion} disabled={eliminando}>
        {eliminando ? 'Eliminando...' : 'Eliminar Producto'}
      </button>

      {error && <p>Hubo un error o el producto no existe: {error}</p>}

      {eliminadoOk && (
        <p>
          <strong>¡Producto #{productoId} eliminado con éxito!</strong>
        </p>
      )}
    </div>
  );
}