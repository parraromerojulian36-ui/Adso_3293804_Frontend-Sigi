import { useState } from 'react';

export default function LoginDrawer() {
  const [abierto, setAbierto] = useState(false);
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [sesion, setSesion] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  const manejarLogin = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError(null);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ usuario, contrasena }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al iniciar sesión');
      }

      setSesion(data);
      setUsuario('');
      setContrasena('');
      setAbierto(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div>
      {sesion ? (
        <div className="usuario-activo">
          <span>
            <strong>{sesion.razon_social}</strong> ({sesion.usuario})
          </span>
          <button className="btn-abrir" onClick={() => setSesion(null)}>
            CERRAR SESIÓN
          </button>
        </div>
      ) : (
        <button className="btn-abrir" onClick={() => setAbierto(true)}>
          INICIAR SESIÓN
        </button>
      )}

      {/* Fondo oscuro semitransparente */}
      <div
        className={`drawer-overlay ${abierto ? 'activo' : ''}`}
        onClick={() => setAbierto(false)}
      />

      {/* Panel lateral derecho */}
      <aside className={`drawer-panel ${abierto ? 'activo' : ''}`}>
        <div className="drawer-header">
          <h2>Login</h2>
          <button
            className="btn-cerrar"
            onClick={() => setAbierto(false)}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <p className="drawer-subtitulo">
          Bienvenido. Escriba su usuario y contraseña para iniciar sesión.
        </p>

        <form className="drawer-form" onSubmit={manejarLogin}>
          <label htmlFor="usuario">Usuario</label>
          <input
            id="usuario"
            type="text"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            placeholder="Ej. Inventario"
            required
          />

          <label htmlFor="contrasena">Contraseña</label>
          <input
            id="contrasena"
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            placeholder="••••••••"
            required
          />

          {error && <p className="drawer-error">{error}</p>}

          <button type="submit" className="btn-ingresar" disabled={cargando}>
            {cargando ? 'Verificando...' : 'Ingresar'}
          </button>
        </form>
      </aside>
    </div>
  );
}