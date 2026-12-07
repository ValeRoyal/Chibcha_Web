import { useState } from 'react';

export function LandingHome({ user, onGoSection, onGoPanel }) {
  const [selectedPkg, setSelectedPkg] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [selectedPay, setSelectedPay] = useState('');

  const selectedList = [selectedPkg, selectedPlatform, selectedPay].filter(Boolean);
  const summaryText = selectedList.length
    ? `Tu selección: ${selectedList.join(' · ')}${selectedList.length < 3 ? ' (continúa con los pasos restantes)' : ''}`
    : '';

  return (
    <main id="home">
      <section className="hero" id="inicio">
        <div className="w">
          <h1>Tu presencia en Internet comienza aquí.</h1>
          <p>
            Encuentra el alojamiento web que necesitas, elige tu plataforma y configura la modalidad de pago que mejor
            se adapte a ti.
          </p>
          <div className="badges">
            <span>Empresa de hospedaje web · Sugamuxi</span>
            <span>Colombia y países vecinos</span>
          </div>
          <a className="btn" href="#planes" onClick={(e) => onGoSection(e, 'planes')}>
            Explorar planes de hosting
          </a>
          <a
            className="btn alt"
            href={user ? `#panel/${user.rol.toLowerCase()}` : '#login'}
            onClick={(e) => onGoPanel(e, user ? `panel/${user.rol.toLowerCase()}` : 'login')}
          >
            {user ? 'Ir a mi panel' : 'Iniciar sesión'}
          </a>
          <p style={{ marginTop: 22, fontSize: 16 }}>
            ChibchaWEB ofrece alojamiento web y gestión de dominios para que personas y organizaciones tengan presencia
            en Internet.
          </p>
        </div>
      </section>

      <section className="s" id="servicios">
        <div className="w">
          <h2>Servicios</h2>
          <p className="lead">Lo que ChibchaWEB pone a tu disposición.</p>
          <div className="g">
            <div className="c">
              <div className="ic">
                <svg viewBox="0 0 24 24">
                  <rect x="3" y="4" width="18" height="7" rx="2" />
                  <rect x="3" y="13" width="18" height="7" rx="2" />
                  <path d="M7 7.5h.01M7 16.5h.01" />
                </svg>
              </div>
              <h3>Alojamiento web</h3>
              <ul>
                <li>Tres paquetes comerciales de hosting</li>
                <li>Plataformas Windows y Unix</li>
                <li>Diferentes modalidades de pago</li>
              </ul>
            </div>
            <div className="c">
              <div className="ic">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
                </svg>
              </div>
              <h3>Gestión de dominios</h3>
              <ul>
                <li>Solicitud de registro de dominios</li>
                <li>Solicitud de transferencia de dominios existentes</li>
                <li>Seguimiento de las solicitudes realizadas</li>
              </ul>
            </div>
            <div className="c">
              <div className="ic">
                <svg viewBox="0 0 24 24">
                  <path d="M4 5h16v11H9l-5 4z" />
                </svg>
              </div>
              <h3>Atención y soporte técnico</h3>
              <ul>
                <li>Sistema de tickets para reportar anomalías</li>
                <li>Atención organizada por niveles de soporte</li>
                <li>Seguimiento de los incidentes reportados</li>
              </ul>
            </div>
          </div>
          <p className="note">
            El registro y la transferencia de dominios se gestionan ante registradores externos; ChibchaWEB tramita la
            solicitud, pero no es directamente un registrador.
          </p>
        </div>
      </section>

      <section className="s alt" id="planes">
        <div className="w">
          <h2>Planes de hosting</h2>
          <p className="lead">Tres niveles de servicio para que elijas el que mejor se ajuste a tus necesidades.</p>
          <div className="g">
            {[
              {
                name: 'Chibcha-Platino',
                desc: 'Un nivel de servicio pensado para quienes buscan el paquete más completo de la oferta.',
              },
              {
                name: 'Chibcha-Plata',
                desc: 'Un nivel intermedio para quienes quieren equilibrio entre alcance y necesidades.',
              },
              {
                name: 'Chibcha-Oro',
                desc: 'Un nivel de servicio para dar tus primeros pasos o hacer crecer tu presencia en línea.',
              },
            ].map((pkg) => (
              <div key={pkg.name} className={`c pk${selectedPkg === pkg.name ? ' sel' : ''}`}>
                <span className="tag">Paquete</span>
                <h3>{pkg.name}</h3>
                <p>{pkg.desc}</p>
                <button
                  className="btn"
                  type="button"
                  onClick={() => {
                    setSelectedPkg(pkg.name);
                    document.getElementById('o-pk')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                  }}
                >
                  Seleccionar paquete
                </button>
              </div>
            ))}
          </div>

          <h2 style={{ marginTop: 56 }}>Arma el plan de hosting que necesitas</h2>
          <p className="lead">Tu contratación combina tres decisiones, una a la vez.</p>
          <div className="steps">
            <div className="st">
              <h3>Elige tu paquete</h3>
              <p style={{ color: 'var(--muted)' }}>Uno de los tres paquetes disponibles.</p>
              <div className="opts" id="o-pk">
                {[
                  ['Chibcha-Platino', 'Platino'],
                  ['Chibcha-Plata', 'Plata'],
                  ['Chibcha-Oro', 'Oro'],
                ].map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={`opt${selectedPkg === val ? ' on' : ''}`}
                    onClick={() => setSelectedPkg(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="st">
              <h3>Selecciona tu plataforma</h3>
              <p style={{ color: 'var(--muted)' }}>
                Es el sistema operativo base del servidor donde se alojará tu servicio.
              </p>
              <div className="opts" id="o-pl">
                {['Windows', 'Unix'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    className={`opt${selectedPlatform === val ? ' on' : ''}`}
                    onClick={() => setSelectedPlatform(val)}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
            <div className="st">
              <h3>Escoge tu modalidad de pago</h3>
              <p style={{ color: 'var(--muted)' }}>Cada cuánto se realiza el pago del servicio.</p>
              <div className="opts" id="o-pa">
                {['Mensual', 'Trimestral', 'Semestral', 'Anual'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    className={`opt${selectedPay === val ? ' on' : ''}`}
                    onClick={() => setSelectedPay(val)}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {summaryText && (
            <div className="sum" aria-live="polite">
              {summaryText}
            </div>
          )}
          <a
            className="btn"
            href={user ? `#panel/${user.rol.toLowerCase()}` : '#login'}
            onClick={(e) => onGoPanel(e, user ? `panel/${user.rol.toLowerCase()}` : 'login')}
          >
            Iniciar contratación
          </a>
          <p className="note">
            Para contratar necesitas iniciar sesión o crear una cuenta. Solo puedes combinar las opciones definidas por
            ChibchaWEB.
          </p>
        </div>
      </section>

      <section className="s" id="plataformas">
        <div className="w">
          <h2>Plataformas disponibles</h2>
          <p className="lead">Al configurar tu servicio eliges la plataforma operativa base.</p>
          <div className="g">
            <div className="c">
              <div className="ic">
                <svg viewBox="0 0 24 24">
                  <path d="M3 5l8-1v8H3zM13 4l8-1v9h-8zM3 14h8v7l-8-1zM13 14h8v7l-8-1z" />
                </svg>
              </div>
              <h3>Windows</h3>
              <p>Plataforma de servidor Windows. Opción disponible para contratar tu servicio de hosting.</p>
            </div>
            <div className="c">
              <div className="ic">
                <svg viewBox="0 0 24 24">
                  <path d="M4 6l5 5-5 5M12 17h8" />
                </svg>
              </div>
              <h3>Unix</h3>
              <p>Plataforma de servidor Unix. Opción disponible para contratar tu servicio de hosting.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="s alt" id="pagos">
        <div className="w">
          <h2>Modalidades de pago</h2>
          <p className="lead">Elige la periodicidad de facturación al contratar tu servicio.</p>
          <div className="g" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
            {['Mensual', 'Trimestral', 'Semestral', 'Anual'].map((item) => (
              <div key={item} className="c">
                <h3>{item}</h3>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 22 }}>El sistema permite registrar tarjetas de crédito previamente validadas:</p>
          <div className="pay">
            <span>VISA</span>
            <span>MASTERCARD</span>
            <span>DINERS</span>
          </div>
        </div>
      </section>

      <section className="s" id="distribuidores">
        <div className="w">
          <h2>Programa de distribuidores</h2>
          <p className="lead">
            Los distribuidores administran dominios y el sistema les asigna automáticamente una categoría según la
            cantidad que administran. No se puede modificar manualmente.
          </p>
          <div className="g">
            <div className="c">
              <span className="tag" style={{ color: 'var(--vino)', fontSize: 13, letterSpacing: '0.08em' }}>
                DISTRIBUIDOR BÁSICO
              </span>
              <div className="cm">10 %</div>
              <p style={{ marginTop: 10 }}>de comisión. Hasta 100 dominios administrados.</p>
            </div>
            <div className="c" style={{ border: '2px solid var(--vino)' }}>
              <span className="tag" style={{ color: 'var(--vino)', fontSize: 13, letterSpacing: '0.08em' }}>
                DISTRIBUIDOR PREMIUM
              </span>
              <div className="cm">15 %</div>
              <p style={{ marginTop: 10 }}>de comisión. Desde 101 dominios administrados.</p>
            </div>
          </div>
          <p style={{ marginTop: 22 }}>
            El sistema calcula automáticamente la comisión aplicando el porcentaje de tu categoría sobre los montos
            cobrados. La liquidación es mensual, según los dominios activos que administras. Desde tu cuenta podrás
            consultar tus dominios, tu categoría y tu comisión.
          </p>
          <a
            className="btn"
            href={user ? `#panel/${user.rol.toLowerCase()}` : '#login'}
            onClick={(e) => onGoPanel(e, user ? `panel/${user.rol.toLowerCase()}` : 'login')}
          >
            Participar como distribuidor
          </a>
        </div>
      </section>
    </main>
  );
}
