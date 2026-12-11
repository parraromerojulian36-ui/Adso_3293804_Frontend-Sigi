import './home.css';

export default function Navbar({
  vistaActiva,
  setVistaActiva,
  sesion,
  onCerrarSesion,
}) {
  const enlaces = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'productos', label: 'Productos' },
    { id: 'ventas', label: 'Ventas' },
    { id: 'terceros', label: 'Terceros' },
    { id: 'empleados', label: 'Empleados' },
  ];

  return (
    <header className="sigi-navbar">
      {/* MARCA / LOGO */}
      <div
        className="sigi-brand"
        onClick={() => setVistaActiva('inicio')}
        role="button"
        tabIndex={0}
      >
        <div className="sigi-logo-icon" aria-hidden="true">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#164229"
            strokeWidth="2"
          >
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </svg>
        </div>
        <div>
          <span className="sigi-brand-name">SIGI AGRO</span>
          <span className="sigi-brand-sub">
            Sistema Integral de Gestión de Inventarios
          </span>
        </div>
      </div>

      {/* ENLACES CENTRALES */}
      <nav className="sigi-nav-links">
        {enlaces.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`sigi-nav-btn ${vistaActiva === item.id ? 'active' : ''}`}
            onClick={() => setVistaActiva(item.id)}
          >
            {item.label}
          </button>
        ))}

        <a
          href="http://127.0.0.1:8000/admin/"
          target="_blank"
          rel="noopener noreferrer"
          className="sigi-nav-external"
        >
          Admin Django
        </a>
      </nav>

      {/* ZONA DE SESIÓN ACTIVA */}
      <div className="sigi-session-box">
        <div className="sigi-user-pill">
          <span className="sigi-user-avatar" aria-hidden="true">👤</span>
          <div className="sigi-user-info">
            <span className="sigi-user-empresa">
              {sesion?.razon_social || 'TecniJesus SAS'}
            </span>
            <span className="sigi-user-role">
              @{sesion?.usuario || 'Inventario'}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="sigi-btn-logout"
          onClick={onCerrarSesion}
        >
          Cerrar Sesión
        </button>
      </div>
    </header>
  );
}