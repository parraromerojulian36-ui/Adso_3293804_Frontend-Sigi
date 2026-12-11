import { useState } from 'react';

export default function CrearProducto() {
  const [formData, setFormData] = useState({
    codigo_sku: '',
    nombre: '',
    categoria: '',
    precio_venta: '',
    descripcion: '',
    imagen: ''
  });

  const [respuesta, setRespuesta] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError(null);
    setRespuesta(null);

    const payload = {
      ...formData,
      precio_venta: parseFloat(formData.precio_venta) || 0,
      imagen: formData.imagen.trim() === '' ? null : formData.imagen,
    };

    try {
      const response = await fetch('http://127.0.0.1:8000/api/Productos/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(JSON.stringify(data));
      }

      setRespuesta(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div>
      <h2>Crear Nuevo Producto</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Código SKU:</label>
          <input
            type="text"
            name="codigo_sku"
            value={formData.codigo_sku}
            onChange={handleChange}
            placeholder="Ej. SKU-101"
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
            placeholder="Ej. Arroz 1kg"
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
            placeholder="Ej. Comida"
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
            placeholder="Descripción del producto..."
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

        <button type="submit" disabled={cargando}>
          {cargando ? 'Enviando...' : 'Crear Producto (POST)'}
        </button>
      </form>

      {error && (
        <div>
          <strong>Error:</strong> {error}
        </div>
      )}

      {respuesta && (
        <div>
          <h4>¡Producto creado con éxito!</h4>
          <pre>{JSON.stringify(respuesta, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}