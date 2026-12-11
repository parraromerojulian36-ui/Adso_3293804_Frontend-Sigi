import React, { useState } from 'react';
import './App.css';

export default function LandingPage() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    usuario: '',
    password: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Aquí puedes conectar la lógica o petición API para iniciar sesión
    console.log('Iniciando sesión con:', formData);
  };

  return (
    <>
      {/* Barra de navegación superior */}
      <header className="navbar">
        <div className="navbar-container">
          <a href="#" className="brand">
            <div className="brand-icon" aria-hidden="true">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" />
                <path d="M12 22V12" />
                <path d="M21 7l-9 5-9-5" />
                <circle cx="17" cy="4" r="2" fill="#F5C81B" stroke="none" />
              </svg>
            </div>
            <div className="brand-text">
              <span className="brand-title">SIGI AGRO</span>
              <span className="brand-subtitle">
                Sistema Integral de Gestión de Inventarios
              </span>
            </div>
          </a>

          <nav className="nav-links" aria-label="Navegación principal">
            <a href="#inicio" className="active">
              Inicio
            </a>
            <a href="#soluciones">Soluciones</a>
            <a href="#nosotros">Nosotros</a>
            <a href="#contacto">Contacto</a>
          </nav>

          <button
            type="button"
            className="btn-nav-login"
            onClick={() => setIsDrawerOpen(true)}
          >
            Iniciar Sesión
          </button>
        </div>
      </header>

      {/* Sección Principal (Hero) */}
      <main id="inicio" className="hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <span className="hero-badge">SOFTWARE AGRÍCOLA • SIGI AGRO</span>
          <h1 className="hero-title">
            Todo para tu campo
            <br />
            en un solo lugar
          </h1>
          <p className="hero-description">
            Sistema Integral de Gestión de Inventarios para potenciar tu
            producción agrícola. Controla insumos, stock de fertilizantes,
            semillas y almacenamiento en tiempo real.
          </p>
          <div className="hero-actions">
            <a href="#soluciones" className="btn-secondary-hero">
              Conocer más
            </a>
          </div>
        </div>
      </main>

      {/* Pie de página */}
      <footer className="footer">
        <div className="footer-container">
          <span>© 2026 SIGI AGRO</span>
          <a href="#terminos">Términos de servicio</a>
          <a href="#privacidad">Política de privacidad</a>
          <span className="separator">•</span>
          <span className="separator">•</span>
          <span className="separator">•</span>
        </div>
      </footer>

      {/* Fondo oscuro al abrir el panel de Login */}
      <div
        className={`drawer-backdrop ${isDrawerOpen ? 'active' : ''}`}
        onClick={() => setIsDrawerOpen(false)}
      ></div>

      {/* Panel lateral derecho de Inicio de Sesión */}
      <aside
        className={`login-drawer ${isDrawerOpen ? 'open' : ''}`}
        aria-hidden={!isDrawerOpen}
        aria-labelledby="loginTitle"
      >
        <div className="drawer-header">
          <button
            type="button"
            className="btn-close-drawer"
            onClick={() => setIsDrawerOpen(false)}
            aria-label="Cerrar panel de inicio de sesión"
          >
            &times;
          </button>
        </div>

        <div className="drawer-body">
          <h2 id="loginTitle" className="drawer-title">
            Iniciar Sesión
          </h2>
          <p className="drawer-subtitle">Ingresa a tu cuenta de SIGI AGRO</p>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="usuario">Usuario</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <input
                  type="text"
                  id="usuario"
                  name="usuario"
                  placeholder="Nombre de usuario o correo"
                  value={formData.usuario}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Contraseña</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="btn-toggle-pass"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-submit-login">
              Iniciar Sesión
            </button>
          </form>

          <p className="drawer-register">
            ¿No tienes cuenta? <a href="#solicitar">Solicitar acceso</a>
          </p>
        </div>

        <div className="drawer-footer-image">
          <img
            src=""
            alt="Cultivos agrícolas verdes"
          />
        </div>
      </aside>
    </>
  );
}