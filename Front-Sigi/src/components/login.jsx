import { useState } from 'react';
import './LoginDrawer.css';

export default function LoginDrawer({ onLoginExitoso }) {
  const [abierto, setAbierto] = useState(false);
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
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
        throw new Error(data.error || 'Usuario o contraseña incorrectos');
      }

      setUsuario('');
      setContrasena('');
      setAbierto(false);
      onLoginExitoso(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="sigi-btn-login-landing"
        onClick={() => setAbierto(true)}
      >
        Iniciar Sesión
      </button>

      <div
        className={`drawer-overlay ${abierto ? 'activo' : ''}`}
        onClick={() => setAbierto(false)}
      />

      <aside className={`drawer-panel ${abierto ? 'activo' : ''}`}>
        <div className="drawer-header">
          <h2>Iniciar Sesión — SIGI AGRO</h2>
          <button
            type="button"
            className="btn-cerrar"
            onClick={() => setAbierto(false)}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <p className="drawer-subtitulo">
          Ingresa el usuario y contraseña de tu empresa para acceder al Panel de Control.
        </p>

        <form className="drawer-form" onSubmit={manejarLogin}>
          <div className="campo-grupo">
            <label htmlFor="login-usuario">Usuario</label>
            <input
              id="login-usuario"
              type="text"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              placeholder="Ej. Inventario"
              required
            />
          </div>

          <div className="campo-grupo">
            <label htmlFor="login-contrasena">Contraseña</label>
            <input
              id="login-contrasena"
              type="password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p className="drawer-error">{error}</p>}

          <button type="submit" className="btn-ingresar" disabled={cargando}>
            {cargando ? 'Verificando...' : 'Ingresar al Panel'}
          </button>
        </form>
      </aside>
    </>
  );
}