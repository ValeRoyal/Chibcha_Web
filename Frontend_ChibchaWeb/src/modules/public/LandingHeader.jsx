import { LandingLogo } from '../../components/BrandIcons.jsx';

export function LandingHeader({ user, onGoSection, onGoPanel }) {
  return (
    <header>
      <div className="w">
        <a className="brand" href="#inicio" onClick={(e) => onGoSection(e, 'inicio')}>
          <LandingLogo />
          ChibchaWEB
        </a>
        <nav aria-label="Principal">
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
          {user ? (
            <a
              className="cta"
              href={`#panel/${user.rol.toLowerCase()}`}
              onClick={(e) => onGoPanel(e, `panel/${user.rol.toLowerCase()}`)}
            >
              Ir a mi panel
            </a>
          ) : (
            <>
              <a className="cta" href="#login" onClick={(e) => onGoPanel(e, 'login')}>
                Iniciar sesión
              </a>
              <a className="cta" href="#registro" onClick={(e) => onGoPanel(e, 'registro')}>
                Registrarse
              </a>
              <a
                className="cta secondary"
                href="#recuperar"
                onClick={(e) => onGoPanel(e, 'recuperar')}
              >
                Recuperar contraseña
              </a>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
