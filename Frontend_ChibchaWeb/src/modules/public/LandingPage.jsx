import { useEffect, useState } from 'react';
import { LandingLogo } from '../../components/BrandIcons.jsx';

export function LandingPage({
  route,
  user,
  busy,
  message,
  error,
  onNavigate,
  onLogin,
  onRegister,
  onRecover,
  onReset,
}) {
  const [selectedPkg, setSelectedPkg] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [selectedPay, setSelectedPay] = useState('');

  const [loginForm, setLoginForm] = useState({ correo: '', contrasenia: '' });
  const [recoverEmail, setRecoverEmail] = useState('');
  const [resetForm, setResetForm] = useState({ token: '', nuevaContrasenia: '' });
  const [regForm, setRegForm] = useState({
    nombre: '',
    apellidos: '',
    identificacion: '',
    correo: '',
    pais: '170',
    ciudad: '',
    direccionResidencia: '',
    telefono: '',
    contrasenia: '',
  });
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    setLocalError('');
    if (route === 'restablecer') {
      const hashQuery = window.location.hash.split('?')[1] || '';
      const queryToken =
        new URLSearchParams(window.location.search).get('token') ||
        new URLSearchParams(hashQuery).get('token') ||
        '';
      setResetForm((prev) => ({ ...prev, token: queryToken }));
    }
  }, [route]);

  const isAuthPanel = ['login', 'recuperar', 'registro', 'restablecer'].includes(route);
  const activeFeedback = localError || error || message;
  const isFeedbackError = Boolean(localError || error);

  const selectedList = [selectedPkg, selectedPlatform, selectedPay].filter(Boolean);
  const summaryText = selectedList.length
    ? `Tu selección: ${selectedList.join(' · ')}${selectedList.length < 3 ? ' (continúa con los pasos restantes)' : ''}`
    : '';

  const goSection = (e, id) => {
    e.preventDefault();
    if (isAuthPanel) {
      onNavigate('inicio');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const goPanel = (e, target) => {
    e.preventDefault();
    onNavigate(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLocalError('');
    if (!loginForm.correo.trim() || !loginForm.contrasenia) {
      setLocalError('Completa el correo y la contraseña.');
      return;
    }
    onLogin({ correo: loginForm.correo.trim(), contrasenia: loginForm.contrasenia });
  };

  const handleRecoverSubmit = (e) => {
    e.preventDefault();
    setLocalError('');
    if (!recoverEmail.trim()) {
      setLocalError('Escribe el correo registrado en tu cuenta.');
      return;
    }
    onRecover({ correo: recoverEmail.trim() });
  };

  const handleResetSubmit = (e) => {
    e.preventDefault();
    setLocalError('');
    if (!resetForm.token || !resetForm.nuevaContrasenia) {
      setLocalError('Completa la nueva contraseña.');
      return;
    }
    onReset({ token: resetForm.token, nuevaContrasenia: resetForm.nuevaContrasenia });
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setLocalError('');
    const required = ['nombre', 'apellidos', 'identificacion', 'correo', 'pais', 'ciudad', 'telefono', 'contrasenia'];
    if (required.some((k) => !String(regForm[k] ?? '').trim())) {
      setLocalError('Completa todos los campos obligatorios.');
      return;
    }
    onRegister({
      ...regForm,
      nombre: regForm.nombre.trim(),
      apellidos: regForm.apellidos.trim(),
      identificacion: regForm.identificacion.trim(),
      correo: regForm.correo.trim(),
      pais: Number(regForm.pais),
      ciudad: regForm.ciudad.trim(),
      direccionResidencia: regForm.direccionResidencia.trim(),
      telefono: regForm.telefono.trim(),
    });
  };

  return (
    <div className="landing-app">
      <header>
        <div className="w">
          <a className="brand" href="#inicio" onClick={(e) => goSection(e, 'inicio')}>
            <LandingLogo />
            ChibchaWEB
          </a>
          <nav aria-label="Principal">
            <a href="#inicio" onClick={(e) => goSection(e, 'inicio')}>
              Inicio
            </a>
            <a href="#servicios" onClick={(e) => goSection(e, 'servicios')}>
              Servicios
            </a>
            <a href="#planes" onClick={(e) => goSection(e, 'planes')}>
              Planes de hosting
            </a>
            <a href="#distribuidores" onClick={(e) => goSection(e, 'distribuidores')}>
              Distribuidores
            </a>
            {user ? (
              <a
                className="cta"
                href={`#panel/${user.rol.toLowerCase()}`}
                onClick={(e) => goPanel(e, `panel/${user.rol.toLowerCase()}`)}
              >
                Ir a mi panel
              </a>
            ) : (
              <>
                <a className="cta" href="#login" onClick={(e) => goPanel(e, 'login')}>
                  Iniciar sesión
                </a>
                <a className="cta" href="#registro" onClick={(e) => goPanel(e, 'registro')}>
                  Registrarse
                </a>
                <a
                  className="cta secondary"
                  href="#recuperar"
                  onClick={(e) => goPanel(e, 'recuperar')}
                >
                  Recuperar contraseña
                </a>
              </>
            )}
          </nav>
        </div>
      </header>

      {!isAuthPanel && (
        <main id="home">
          <section className="hero" id="inicio">
            <div className="w">
              <h1>Tu presencia en Internet comienza aquí.</h1>
              <p>
                Encuentra el alojamiento web que necesitas, elige tu plataforma y configura la modalidad de pago que
                mejor se adapte a ti.
              </p>
              <div className="badges">
                <span>Empresa de hospedaje web · Sugamuxi</span>
                <span>Colombia y países vecinos</span>
              </div>
              <a className="btn" href="#planes" onClick={(e) => goSection(e, 'planes')}>
                Explorar planes de hosting
              </a>
              <a
                className="btn alt"
                href={user ? `#panel/${user.rol.toLowerCase()}` : '#login'}
                onClick={(e) => goPanel(e, user ? `panel/${user.rol.toLowerCase()}` : 'login')}
              >
                {user ? 'Ir a mi panel' : 'Iniciar sesión'}
              </a>
              <p style={{ marginTop: 22, fontSize: 16 }}>
                ChibchaWEB ofrece alojamiento web y gestión de dominios para que personas y organizaciones tengan
                presencia en Internet.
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
                El registro y la transferencia de dominios se gestionan ante registradores externos; ChibchaWEB tramita
                la solicitud, pero no es directamente un registrador.
              </p>
            </div>
          </section>

          <section className="s alt" id="planes">
            <div className="w">
              <h2>Planes de hosting</h2>
              <p className="lead">
                Tres niveles de servicio para que elijas el que mejor se ajuste a tus necesidades.
              </p>
              <div className="g">
                <div className={`c pk${selectedPkg === 'Chibcha-Platino' ? ' sel' : ''}`}>
                  <span className="tag">Paquete</span>
                  <h3>Chibcha-Platino</h3>
                  <p>Un nivel de servicio pensado para quienes buscan el paquete más completo de la oferta.</p>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => {
                      setSelectedPkg('Chibcha-Platino');
                      document.getElementById('o-pk')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                    }}
                  >
                    Seleccionar paquete
                  </button>
                </div>
                <div className={`c pk${selectedPkg === 'Chibcha-Plata' ? ' sel' : ''}`}>
                  <span className="tag">Paquete</span>
                  <h3>Chibcha-Plata</h3>
                  <p>Un nivel intermedio para quienes quieren equilibrio entre alcance y necesidades.</p>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => {
                      setSelectedPkg('Chibcha-Plata');
                      document.getElementById('o-pk')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                    }}
                  >
                    Seleccionar paquete
                  </button>
                </div>
                <div className={`c pk${selectedPkg === 'Chibcha-Oro' ? ' sel' : ''}`}>
                  <span className="tag">Paquete</span>
                  <h3>Chibcha-Oro</h3>
                  <p>Un nivel de servicio para dar tus primeros pasos o hacer crecer tu presencia en línea.</p>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => {
                      setSelectedPkg('Chibcha-Oro');
                      document.getElementById('o-pk')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                    }}
                  >
                    Seleccionar paquete
                  </button>
                </div>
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
                onClick={(e) => goPanel(e, user ? `panel/${user.rol.toLowerCase()}` : 'login')}
              >
                Iniciar contratación
              </a>
              <p className="note">
                Para contratar necesitas iniciar sesión o crear una cuenta. Solo puedes combinar las opciones definidas
                por ChibchaWEB.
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
                <div className="c">
                  <h3>Mensual</h3>
                </div>
                <div className="c">
                  <h3>Trimestral</h3>
                </div>
                <div className="c">
                  <h3>Semestral</h3>
                </div>
                <div className="c">
                  <h3>Anual</h3>
                </div>
              </div>
              <p style={{ marginTop: 22 }}>
                El sistema permite registrar tarjetas de crédito previamente validadas:
              </p>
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
                onClick={(e) => goPanel(e, user ? `panel/${user.rol.toLowerCase()}` : 'login')}
              >
                Participar como distribuidor
              </a>
            </div>
          </section>
        </main>
      )}

      {route === 'login' && (
        <section className="panel on">
          <div className="w">
            <form className="fm" onSubmit={handleLoginSubmit}>
              <h2>Iniciar sesión</h2>
              <p style={{ color: 'var(--muted)' }}>Accede a tu cuenta de ChibchaWEB.</p>
              <label htmlFor="le">Correo electrónico</label>
              <input
                id="le"
                type="email"
                autoComplete="email"
                placeholder="tucorreo@ejemplo.com"
                value={loginForm.correo}
                onChange={(e) => setLoginForm((p) => ({ ...p, correo: e.target.value }))}
              />
              <label htmlFor="lp">Contraseña</label>
              <input
                id="lp"
                type="password"
                autoComplete="current-password"
                value={loginForm.contrasenia}
                onChange={(e) => setLoginForm((p) => ({ ...p, contrasenia: e.target.value }))}
              />
              <button className="btn" type="submit" disabled={busy}>
                {busy ? 'Procesando…' : 'Iniciar sesión'}
              </button>
              {activeFeedback && (
                <div className={`ok on${isFeedbackError ? ' err' : ''}`} role={isFeedbackError ? 'alert' : 'status'}>
                  {activeFeedback}
                </div>
              )}
              <button className="lk" type="button" onClick={(e) => goPanel(e, 'recuperar')}>
                ¿Olvidaste tu contraseña?
              </button>
              <button className="lk" type="button" onClick={(e) => goPanel(e, 'registro')}>
                ¿No tienes cuenta? Regístrate
              </button>
              <button
                className="lk"
                type="button"
                style={{ color: 'var(--muted)' }}
                onClick={(e) => goPanel(e, 'inicio')}
              >
                ← Volver al inicio
              </button>
            </form>
          </div>
        </section>
      )}

      {route === 'recuperar' && (
        <section className="panel on">
          <div className="w">
            <form className="fm" onSubmit={handleRecoverSubmit}>
              <h2>Recuperar contraseña</h2>
              <p style={{ color: 'var(--muted)' }}>Ingresa el correo electrónico registrado en tu cuenta.</p>
              <label htmlFor="re">Correo electrónico</label>
              <input
                id="re"
                type="email"
                placeholder="tucorreo@ejemplo.com"
                value={recoverEmail}
                onChange={(e) => setRecoverEmail(e.target.value)}
              />
              <button className="btn" type="submit" disabled={busy}>
                {busy ? 'Enviando…' : 'Enviar solicitud de recuperación'}
              </button>
              {activeFeedback && (
                <div className={`ok on${isFeedbackError ? ' err' : ''}`} role={isFeedbackError ? 'alert' : 'status'}>
                  {activeFeedback}
                </div>
              )}
              <button className="lk" type="button" onClick={(e) => goPanel(e, 'login')}>
                ← Volver a Iniciar sesión
              </button>
            </form>
          </div>
        </section>
      )}

      {route === 'restablecer' && (
        <section className="panel on">
          <div className="w">
            <form className="fm" onSubmit={handleResetSubmit}>
              <h2>Crear nueva contraseña</h2>
              <p style={{ color: 'var(--muted)' }}>Elige una nueva contraseña para tu cuenta.</p>
              <label htmlFor="rnp">Nueva contraseña</label>
              <input
                id="rnp"
                type="password"
                autoComplete="new-password"
                value={resetForm.nuevaContrasenia}
                onChange={(e) => setResetForm((p) => ({ ...p, nuevaContrasenia: e.target.value }))}
              />
              <button className="btn" type="submit" disabled={busy}>
                {busy ? 'Actualizando…' : 'Actualizar contraseña'}
              </button>
              {activeFeedback && (
                <div className={`ok on${isFeedbackError ? ' err' : ''}`} role={isFeedbackError ? 'alert' : 'status'}>
                  {activeFeedback}
                </div>
              )}
              <button className="lk" type="button" onClick={(e) => goPanel(e, 'login')}>
                ← Volver a Iniciar sesión
              </button>
            </form>
          </div>
        </section>
      )}

      {route === 'registro' && (
        <section className="panel on">
          <div className="w">
            <form className="fm" onSubmit={handleRegisterSubmit}>
              <h2>Crear cuenta</h2>
              <p style={{ color: 'var(--muted)' }}>Regístrate para contratar servicios de ChibchaWEB.</p>
              <label htmlFor="rn">Nombre</label>
              <input
                id="rn"
                type="text"
                autoComplete="given-name"
                value={regForm.nombre}
                onChange={(e) => setRegForm((p) => ({ ...p, nombre: e.target.value }))}
              />
              <label htmlFor="ra">Apellidos</label>
              <input
                id="ra"
                type="text"
                autoComplete="family-name"
                value={regForm.apellidos}
                onChange={(e) => setRegForm((p) => ({ ...p, apellidos: e.target.value }))}
              />
              <label htmlFor="rid">Número de identificación</label>
              <input
                id="rid"
                type="text"
                value={regForm.identificacion}
                onChange={(e) => setRegForm((p) => ({ ...p, identificacion: e.target.value }))}
              />
              <label htmlFor="rc">Correo electrónico</label>
              <input
                id="rc"
                type="email"
                autoComplete="email"
                value={regForm.correo}
                onChange={(e) => setRegForm((p) => ({ ...p, correo: e.target.value }))}
              />
              <label htmlFor="rpais">País · código numérico</label>
              <input
                id="rpais"
                type="number"
                min="1"
                value={regForm.pais}
                onChange={(e) => setRegForm((p) => ({ ...p, pais: e.target.value }))}
              />
              <label htmlFor="rciu">Ciudad</label>
              <input
                id="rciu"
                type="text"
                autoComplete="address-level2"
                value={regForm.ciudad}
                onChange={(e) => setRegForm((p) => ({ ...p, ciudad: e.target.value }))}
              />
              <label htmlFor="rdir">Dirección de residencia · opcional</label>
              <input
                id="rdir"
                type="text"
                autoComplete="street-address"
                value={regForm.direccionResidencia}
                onChange={(e) => setRegForm((p) => ({ ...p, direccionResidencia: e.target.value }))}
              />
              <label htmlFor="rtel">Teléfono</label>
              <input
                id="rtel"
                type="tel"
                autoComplete="tel"
                value={regForm.telefono}
                onChange={(e) => setRegForm((p) => ({ ...p, telefono: e.target.value }))}
              />
              <label htmlFor="rpw">Contraseña</label>
              <input
                id="rpw"
                type="password"
                autoComplete="new-password"
                value={regForm.contrasenia}
                onChange={(e) => setRegForm((p) => ({ ...p, contrasenia: e.target.value }))}
              />
              <button className="btn" type="submit" disabled={busy}>
                {busy ? 'Creando cuenta…' : 'Crear cuenta'}
              </button>
              {activeFeedback && (
                <div className={`ok on${isFeedbackError ? ' err' : ''}`} role={isFeedbackError ? 'alert' : 'status'}>
                  {activeFeedback}
                </div>
              )}
              <button className="lk" type="button" onClick={(e) => goPanel(e, 'login')}>
                ← Ya tengo cuenta
              </button>
            </form>
          </div>
        </section>
      )}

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
              <a href="#inicio" onClick={(e) => goSection(e, 'inicio')}>
                Inicio
              </a>
              <a href="#servicios" onClick={(e) => goSection(e, 'servicios')}>
                Servicios
              </a>
              <a href="#planes" onClick={(e) => goSection(e, 'planes')}>
                Planes de hosting
              </a>
              <a href="#distribuidores" onClick={(e) => goSection(e, 'distribuidores')}>
                Distribuidores
              </a>
              <a href="#login" onClick={(e) => goPanel(e, 'login')}>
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
    </div>
  );
}
