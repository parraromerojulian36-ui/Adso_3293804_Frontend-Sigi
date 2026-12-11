import { useEffect, useState } from 'react';

export function ListaEmpresas() {
  const [empresas, setEmpresas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const obtenerEmpresas = async () => {
      try {
        const respuesta = await fetch('http://127.0.0.1:8000/api/Usuarios_empresa/', {
          headers: { Accept: 'application/json' },
        });

        if (!respuesta.ok) {
          throw new Error(`Error HTTP: ${respuesta.status}`);
        }

        const datos = await respuesta.json();
        setEmpresas(datos);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    obtenerEmpresas();
  }, []);

  if (cargando) return <p>Cargando empresas...</p>;
  if (error) return <p>Hubo un error: {error}</p>;
  if (empresas.length === 0) return <p>No hay empresas registradas todavía.</p>;

  return (
    <div>
      <h2>Empresas Registradas</h2>

      <ul>
        {empresas.map((emp) => (
          <li key={emp.id}>
            <h3>#{emp.id} - {emp.razon_social}</h3>
            <p><strong>Usuario:</strong> {emp.usuario || 'Sin asignar'}</p>
            <p><strong>Tipo razón social:</strong> {emp.tipo_razon_social}</p>
            <p><strong>Tipo comercio:</strong> {emp.tipo_comercio}</p>
            <p>
              <strong>Identificación:</strong> {emp.tipo_identificacion} {emp.identificacion}
              {emp.digito_verificacion ? `-${emp.digito_verificacion}` : ''}
            </p>
            <p><strong>Correo:</strong> {emp.correo}</p>
            <p><strong>Dirección:</strong> {emp.direccion || 'No registrada'}</p>
            <p><strong>Contacto:</strong> {emp.contacto || 'No registrado'}</p>
            <hr />
          </li>
        ))}
      </ul>
    </div>
  );
}