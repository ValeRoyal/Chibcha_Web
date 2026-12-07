export function LandingFooter({ onGoSection, onGoPanel }) {
  return (
    <footer>
      <div className="w">
        <div className="g">
          <div>
            <h3>ChibchaWEB</h3>
            <p>Servicios de hosting y gestión de dominios.</p>
            <p>
              Ubicación: Sugamuxi
              <br />
              Cobertura: Colombia y países vecinos
            </p>
          </div>
          <div>
            <h3>Navegación</h3>
            <a href="#inicio" onClick={(e) => onGoSection(e, 'inicio')}>
              Inicio
            </a>
            <a href="#servicios" onClick={(e) => onGoSection(e, 'servicios')}>
              Servicios
            </a>
            <a href="#planes" onClick={(e) => onGoSection(e, 'planes')}>
              Planes de hosting
            </a>
            <a href="#distribuidores" onClick={(e) => onGoSection(e, 'distribuidores')}>
              Distribuidores
            </a>
            <a href="#login" onClick={(e) => onGoPanel(e, 'login')}>
              Iniciar sesión
            </a>
          </div>
          <div>
            <h3>Desarrollado por</h3>
            <a
              className="li"
              href="https://www.linkedin.com/in/silvana-martinez-p"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6c.6-1 1.9-1.9 3.9-1.9 4 0 4.8 2.600 4.800 6V21h-4v-5c0-1.300 0-3-1.900-3s-2.100 1.400-2.100 2.900V21h-4z" />
              </svg>
              Silvana Martínez
            </a>
            <a
              className="li"
              href="https://www.linkedin.com/in/valen-aguilar-/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6c.6-1 1.9-1.9 3.9-1.9 4 0 4.8 2.600 4.800 6V21h-4v-5c0-1.300 0-3-1.900-3s-2.100 1.400-2.100 2.900V21h-4z" />
              </svg>
              Valentina Aguilar
            </a>
          </div>
        </div>
        <div className="cp">© ChibchaWEB. Todos los derechos reservados.</div>
      </div>
    </footer>
  );
}
