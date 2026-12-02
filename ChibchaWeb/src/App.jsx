import { useEffect, useMemo, useState } from 'react';
import { CustomerWorkspace } from './CustomerWorkspace.jsx';
import { AdminPortal, AnalystDomainsWorkspace, DistributorAnalystWorkspace, DistributorWorkspace, SupportWorkspace } from './RoleWorkspaces.jsx';

const roles = {
  CLIENTE: 'Cliente',
  DISTRIBUIDOR: 'Distribuidor',
  ANALISTA_DE_DOMINIOS: 'Analista de dominios',
  ANALISTA_DE_DISTRIBUIDORES: 'Analista de distribuidores',
  ADMINISTRADOR_DE_USUARIOS: 'Administrador de usuarios',
  SOPORTE_TECNICO: 'Soporte técnico',
};

function currentRoute() {
  const params = new URLSearchParams(window.location.search);
  if (window.location.pathname === '/recuperar' && params.has('token')) return 'restablecer';
  const hash = window.location.hash.slice(1);
  return hash.split('?')[0] || 'inicio';
}

function go(route) {
  if (window.location.pathname !== '/') window.history.pushState({}, '', '/');
  window.location.hash = route;
}

async function jsonHeaders() { return { 'Content-Type': 'application/json' }; }

async function post(endpoint, body) {
  const headers = await jsonHeaders();
  const response = await fetch(endpoint, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify(body),
  });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.mensaje || 'No fue posible completar la solicitud.');
  return data;
}

async function requestJson(endpoint, method, body) {
  const headers = await jsonHeaders();
  const response = await fetch(endpoint, {
    method,
    credentials: 'include',
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.mensaje || 'No fue posible completar la solicitud.');
  return data;
}

function Header({ onLogin, onRegister }) {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a className="brand" href="#inicio" onClick={() => go('inicio')}>
          <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="12" r="5"/><path d="M17 8l3 2M31 8l-3 2M24 3v3M24 17v11M16 22h16M6 36c4 4 8 4 12 0s8-4 12 0 8 4 12 0"/></svg>
          ChibchaWEB
        </a>
        <nav aria-label="Principal">
          <a href="#inicio">Inicio</a><a href="#servicios">Servicios</a><a href="#planes">Planes de hosting</a><a href="#distribuidores">Distribuidores</a>
          <button className="nav-cta" onClick={onLogin}>Iniciar sesión</button>
          <button className="nav-plain" onClick={onRegister}>Crear cuenta</button>
        </nav>
      </div>
    </header>
  );
}

function Landing({ user, onLogin, onRegister, onLogout }) {
  const [selection, setSelection] = useState({ paquete: '', plataforma: '', pago: '' });
  const summary = useMemo(() => {
    const parts = [selection.paquete, selection.plataforma, selection.pago && `pago ${selection.pago.toLowerCase()}`].filter(Boolean);
    if (!parts.length) return 'Aún no has hecho ninguna selección.';
    return `Tu selección: ${parts.join(' · ')}${parts.length < 3 ? ' (continúa con los pasos restantes)' : ''}`;
  }, [selection]);
  const select = (key, value) => setSelection((current) => ({ ...current, [key]: value }));

  return (
    <>
      <Header onLogin={onLogin} onRegister={onRegister} />
      <main>
        <section className="hero" id="inicio"><div className="wrap">
          <p className="eyebrow light">Empresa de hospedaje web · Sugamuxi</p>
          <h1>Tu presencia en Internet comienza aquí.</h1>
          <p className="hero-copy">Encuentra el alojamiento web que necesitas, elige tu plataforma y configura la modalidad de pago que mejor se adapte a ti.</p>
          <div className="badges"><span>Colombia y países vecinos</span><span>Hosting y gestión de dominios</span></div>
          <a className="button button-green" href="#planes">Explorar planes de hosting</a>
          <button className="button button-outline" onClick={onLogin}>Iniciar sesión</button>
          <p className="hero-note">ChibchaWEB ofrece alojamiento web y gestión de dominios para que personas y organizaciones tengan presencia en Internet.</p>
        </div></section>

        <section className="section" id="servicios"><div className="wrap">
          <h2>Servicios</h2><p className="lead">Lo que ChibchaWEB pone a tu disposición.</p>
          <div className="grid three">
            <article className="card"><span className="icon">▤</span><h3>Alojamiento web</h3><ul><li>Tres paquetes comerciales de hosting</li><li>Plataformas Windows y Unix</li><li>Diferentes modalidades de pago</li></ul></article>
            <article className="card"><span className="icon">◎</span><h3>Gestión de dominios</h3><ul><li>Solicitud de registro de dominios</li><li>Solicitud de transferencia de dominios existentes</li><li>Seguimiento de las solicitudes realizadas</li></ul></article>
            <article className="card"><span className="icon">▱</span><h3>Atención y soporte técnico</h3><ul><li>Sistema de tickets para reportar anomalías</li><li>Atención organizada por niveles de soporte</li><li>Seguimiento de los incidentes reportados</li></ul></article>
          </div>
          <p className="note">El registro y la transferencia de dominios se gestionan ante registradores externos; ChibchaWEB tramita la solicitud, pero no es directamente un registrador.</p>
        </div></section>

        <section className="section soft" id="planes"><div className="wrap">
          <h2>Planes de hosting</h2><p className="lead">Tres niveles de servicio para que elijas el que mejor se ajuste a tus necesidades.</p>
          <div className="grid three">
            {[
              ['Chibcha-Platino', 'Un nivel de servicio pensado para quienes buscan el paquete más completo de la oferta.'],
              ['Chibcha-Plata', 'Un nivel intermedio para quienes quieren equilibrio entre alcance y necesidades.'],
              ['Chibcha-Oro', 'Un nivel de servicio para dar tus primeros pasos o hacer crecer tu presencia en línea.'],
            ].map(([name, description]) => <article className="card plan" key={name}><span className="eyebrow">Paquete</span><h3>{name}</h3><p>{description}</p><button className="button full" onClick={() => select('paquete', name)}>Seleccionar paquete</button></article>)}
          </div>
          <h2 className="subheading">Arma el plan de hosting que necesitas</h2><p className="lead">Tu contratación combina tres decisiones, una a la vez.</p>
          <div className="grid three steps">
            <Step title="Elige tu paquete" help="Uno de los tres paquetes disponibles." values={['Chibcha-Platino', 'Chibcha-Plata', 'Chibcha-Oro']} value={selection.paquete} onSelect={(v) => select('paquete', v)} />
            <Step title="Selecciona tu plataforma" help="Es el sistema operativo base del servidor donde se alojará tu servicio." values={['Windows', 'Unix']} value={selection.plataforma} onSelect={(v) => select('plataforma', v)} />
            <Step title="Escoge tu modalidad de pago" help="Cada cuánto se realiza el pago del servicio." values={['Mensual', 'Trimestral', 'Semestral', 'Anual']} value={selection.pago} onSelect={(v) => select('pago', v)} />
          </div>
          <div className="summary" aria-live="polite">{summary}</div>
          <button className="button" onClick={user ? () => go(`panel/${user.rol.toLowerCase()}`) : onLogin}>Iniciar contratación</button>
          <p className="note">Para contratar necesitas iniciar sesión o crear una cuenta. Solo puedes combinar las opciones definidas por ChibchaWEB.</p>
        </div></section>

        <section className="section" id="plataformas"><div className="wrap"><h2>Plataformas disponibles</h2><p className="lead">Al configurar tu servicio eliges la plataforma operativa base.</p><div className="grid two"><article className="card"><h3>Windows</h3><p>Plataforma de servidor Windows. Opción disponible para contratar tu servicio de hosting.</p></article><article className="card"><h3>Unix</h3><p>Plataforma de servidor Unix. Opción disponible para contratar tu servicio de hosting.</p></article></div></div></section>

        <section className="section soft" id="pagos"><div className="wrap"><h2>Modalidades de pago</h2><p className="lead">Elige la periodicidad de facturación al contratar tu servicio.</p><div className="grid four compact">{['Mensual', 'Trimestral', 'Semestral', 'Anual'].map((item) => <article className="card" key={item}><h3>{item}</h3></article>)}</div><p className="payment-copy">El sistema permite registrar tarjetas de crédito previamente validadas:</p><div className="pay"><span>VISA</span><span>MASTERCARD</span><span>DINERS</span></div></div></section>

        <section className="section" id="distribuidores"><div className="wrap"><h2>Programa de distribuidores</h2><p className="lead">Los distribuidores administran dominios y el sistema les asigna automáticamente una categoría según la cantidad que administran. No se puede modificar manualmente.</p><div className="grid two"><article className="card commission"><span className="eyebrow">Distribuidor básico</span><strong>10 %</strong><p>de comisión. Hasta 100 dominios administrados.</p></article><article className="card commission selected"><span className="eyebrow">Distribuidor premium</span><strong>15 %</strong><p>de comisión. Desde 101 dominios administrados.</p></article></div><p className="commission-copy">El sistema calcula automáticamente la comisión aplicando el porcentaje de tu categoría sobre los montos cobrados. La liquidación es mensual, según los dominios activos que administras. Desde tu cuenta podrás consultar tus dominios, tu categoría y tu comisión.</p><button className="button" onClick={onRegister}>Participar como distribuidor</button></div></section>

        {user && <section className="section soft"><div className="wrap signed-in"><div><h2>Sesión iniciada</h2><p>{user.nombre} {user.apellidos} · {roles[user.rol] || user.rol}</p></div><button className="button button-outline dark-outline" onClick={onLogout}>Cerrar sesión</button></div></section>}
      </main>
      <footer><div className="wrap footer-grid"><div><h3>ChibchaWEB</h3><p>Servicios de hosting y gestión de dominios.</p><p>Ubicación: Sugamuxi<br />Cobertura: Colombia y países vecinos</p></div><div><h3>Navegación</h3><a href="#inicio">Inicio</a><a href="#servicios">Servicios</a><a href="#planes">Planes de hosting</a><a href="#distribuidores">Distribuidores</a></div><div><h3>Desarrollado por</h3><p>Silvana Martínez<br />Valentina Aguilar</p><p className="footer-small">Los enlaces a perfiles personales están pendientes de confirmación.</p></div></div><div className="wrap copyright">© ChibchaWEB. Todos los derechos reservados.</div></footer>
    </>
  );
}

function Step({ title, help, values, value, onSelect }) {
  return <article className="step card"><h3>{title}</h3><p>{help}</p><div className="options">{values.map((item) => <button key={item} className={`option ${value === item ? 'active' : ''}`} onClick={() => onSelect(item)}>{item.replace('Chibcha-', '')}</button>)}</div></article>;
}

function AuthPanel({ route, onRoute, onLogin, onRegister, busy, message, error }) {
  const [form, setForm] = useState({});
  const [token, setToken] = useState('');
  useEffect(() => {
    setForm({}); setToken('');
    if (route === 'restablecer') {
      const hashQuery = window.location.hash.split('?')[1] || '';
      const queryToken = new URLSearchParams(window.location.search).get('token')
        || new URLSearchParams(hashQuery).get('token');
      if (queryToken) setToken(queryToken);
    }
  }, [route]);
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    if (route === 'login') return onLogin(form);
    if (route === 'registro') return onRegister(form);
    if (route === 'recuperar') return onRoute('recuperacion', form);
    if (route === 'restablecer') return onRoute('restablecimiento', { token, nuevaContrasenia: form.nuevaContrasenia });
  };

  const titles = { login: 'Iniciar sesión', registro: 'Crear cuenta', recuperar: 'Recuperar contraseña', restablecer: 'Crear nueva contraseña' };
  const descriptions = {
    login: 'Accede a tu cuenta de ChibchaWEB.',
    registro: 'Regístrate para contratar servicios de ChibchaWEB.',
    recuperar: 'Ingresa el correo electrónico registrado en tu cuenta.',
    restablecer: 'Elige una nueva contraseña para tu cuenta.',
  };
  return <main className="auth-page"><div className="auth-wrap"><a className="brand auth-brand" href="/" onClick={(event) => { event.preventDefault(); window.location.href = '/'; }}>ChibchaWEB</a><section className="form-card"><h1>{titles[route]}</h1><p className="lead">{descriptions[route]}</p>
    <form onSubmit={submit}>
      {route === 'registro' && <>
        <Field label="Nombre" name="nombre" value={form.nombre} onChange={update} autoComplete="given-name" />
        <Field label="Apellidos" name="apellidos" value={form.apellidos} onChange={update} autoComplete="family-name" />
        <Field label="Número de identificación" name="identificacion" value={form.identificacion} onChange={update} />
      </>}
      {(route === 'login' || route === 'registro' || route === 'recuperar') && <Field label="Correo electrónico" name="correo" type="email" value={form.correo} onChange={update} autoComplete="email" />}
      {route === 'registro' && <>
        <Field label="País · código numérico" name="pais" type="number" min="1" value={form.pais} onChange={update} />
        <Field label="Ciudad" name="ciudad" value={form.ciudad} onChange={update} autoComplete="address-level2" />
        <Field label="Dirección de residencia · opcional" name="direccionResidencia" value={form.direccionResidencia} onChange={update} autoComplete="street-address" required={false} />
        <Field label="Teléfono" name="telefono" type="tel" value={form.telefono} onChange={update} autoComplete="tel" />
      </>}
      {(route === 'login' || route === 'registro' || route === 'restablecer') && <Field label={route === 'restablecer' ? 'Nueva contraseña' : 'Contraseña'} name={route === 'restablecer' ? 'nuevaContrasenia' : 'contrasenia'} type="password" value={route === 'restablecer' ? form.nuevaContrasenia : form.contrasenia} onChange={update} autoComplete={route === 'login' ? 'current-password' : 'new-password'} />}
      <button className="button full form-submit" disabled={busy}>{busy ? 'Procesando…' : ({ login: 'Iniciar sesión', registro: 'Crear cuenta', recuperar: 'Enviar solicitud de recuperación', restablecer: 'Actualizar contraseña' }[route])}</button>
    </form>
    {error && <p className="form-message error" role="alert">{error}</p>}{message && <p className="form-message success" role="status">{message}</p>}
    <div className="form-links">
      {route === 'login' && <><button onClick={() => onRoute('recuperar')}>¿Olvidaste tu contraseña?</button><button onClick={() => onRoute('registro')}>¿No tienes cuenta? Regístrate</button></>}
      {route === 'registro' && <button onClick={() => onRoute('login')}>Ya tengo cuenta</button>}
      {(route === 'recuperar' || route === 'restablecer') && <button onClick={() => onRoute('login')}>Volver a Iniciar sesión</button>}
      <button className="muted-link" onClick={() => { window.location.href = '/'; }}>← Volver al inicio</button>
    </div>
  </section></div></main>;
}

function Field({ label, name, value, onChange, type = 'text', required = true, ...props }) {
  return <label className="field">{label}<input name={name} type={type} value={value ?? ''} onChange={onChange} required={required} {...props} /></label>;
}

function SessionPanel({ user, onLogout }) {
  if (user.rol === 'ADMINISTRADOR_DE_USUARIOS') return <AdminPortal user={user} onLogout={onLogout} userManagement={<AdminUsersPanel user={user} onLogout={onLogout} />} />;
  if (user.rol === 'CLIENTE') return <CustomerWorkspace user={user} onLogout={onLogout} />;
  if (user.rol === 'ANALISTA_DE_DOMINIOS') return <AnalystDomainsWorkspace user={user} onLogout={onLogout} />;
  if (user.rol === 'ANALISTA_DE_DISTRIBUIDORES') return <DistributorAnalystWorkspace user={user} onLogout={onLogout} />;
  if (user.rol === 'DISTRIBUIDOR') return <DistributorWorkspace user={user} onLogout={onLogout} />;
  if (user.rol === 'SOPORTE_TECNICO') return <SupportWorkspace user={user} onLogout={onLogout} />;
  return <main className="auth-page"><section className="form-card session-card"><span className="eyebrow">Sesión iniciada</span><h1>Bienvenida/o, {user.nombre}</h1><p className="lead">Tu cuenta tiene el rol <strong>{roles[user.rol] || user.rol}</strong>.</p><p>El panel de este perfil se incorporará con el módulo correspondiente.</p><button className="button full form-submit" onClick={onLogout}>Cerrar sesión</button><a className="lk" href="/" onClick={(event) => { event.preventDefault(); window.location.href = '/'; }}>Volver al sitio público</a></section></main>;
}

function AdminUsersPanel({ user, onLogout }) {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [roleToAssign, setRoleToAssign] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const loadUsers = async (term = query) => {
    setBusy(true); setError('');
    try {
      const suffix = term.trim() ? `?q=${encodeURIComponent(term.trim())}` : '';
      const response = await fetch(`/api/admin/usuarios${suffix}`, { credentials: 'include' });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.mensaje || 'No fue posible consultar usuarios.');
      setUsers(data || []);
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  };

  useEffect(() => { loadUsers(''); }, []);

  const startCreate = () => {
    setEditing('new'); setSelected(null); setNotice(''); setError('');
    setForm({ rol: 'CLIENTE' });
  };
  const startEdit = (account) => {
    setEditing(account.id); setSelected(account); setNotice(''); setError('');
    setForm({ ...account, contrasenia: '' });
  };
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const save = async (event) => {
    event.preventDefault(); setBusy(true); setNotice(''); setError('');
    const payload = { ...form, pais: Number(form.pais) };
    if (editing !== 'new') delete payload.contrasenia;
    try {
      const saved = editing === 'new'
        ? await requestJson('/api/admin/usuarios', 'POST', payload)
        : await requestJson(`/api/admin/usuarios/${editing}`, 'PUT', payload);
      setNotice(editing === 'new' ? 'La cuenta fue creada.' : 'Los datos del usuario fueron actualizados.');
      setEditing(null); setSelected(saved); await loadUsers('');
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  };
  const deactivate = async (account) => {
    if (!window.confirm(`¿Desactivar la cuenta de ${account.nombre} ${account.apellidos}?`)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await requestJson(`/api/admin/usuarios/${account.id}/desactivar`, 'PATCH');
      setNotice('La cuenta fue desactivada.'); setSelected({ ...account, estado: 'INACTIVO' }); await loadUsers('');
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  };
  const assignRole = async () => {
    if (!selected || !roleToAssign) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const saved = await requestJson(`/api/admin/usuarios/${selected.id}/rol`, 'PATCH', { rol: roleToAssign });
      setSelected(saved); setRoleToAssign(''); setNotice('El rol fue asignado a esta cuenta.'); await loadUsers('');
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  };

  return <div className="admin-page">
    <header className="admin-header"><div className="wrap admin-header-inner"><a className="brand" href="/" onClick={(event) => { event.preventDefault(); window.location.href = '/'; }}>ChibchaWEB</a><div className="admin-account"><span>{user.nombre} · {roles[user.rol]}</span><button className="button button-outline" onClick={onLogout}>Cerrar sesión</button></div></div></header>
    <main className="wrap admin-main"><div className="admin-title"><div><span className="eyebrow">Administración</span><h1>Gestión de usuarios</h1><p className="lead">Consulta perfiles y administra las cuentas registradas.</p></div><button className="button" onClick={startCreate}>Crear usuario</button></div>
      {notice && <p className="form-message success" role="status">{notice}</p>}{error && <p className="form-message error" role="alert">{error}</p>}
      <div className="admin-layout"><section className="admin-list card"><form className="search-form" onSubmit={(event) => { event.preventDefault(); loadUsers(); }}><label className="field">Buscar usuario<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre, correo o identificación" /></label><button className="button" disabled={busy}>Buscar</button></form>
        {busy && <p className="lead">Consultando…</p>}
        {!busy && users.length === 0 && <p className="lead">No se encontraron usuarios.</p>}
        <div className="user-list">{users.map((account) => <button key={account.id} className={`user-row ${selected?.id === account.id ? 'chosen' : ''}`} onClick={() => { setSelected(account); setEditing(null); }}><span className="user-row-main"><strong>{account.nombre} {account.apellidos}</strong><small>{account.correo}</small></span><span className="user-row-meta"><small>{roles[account.rol] || account.rol}</small><small className={account.estado === 'ACTIVO' ? 'status-active' : 'status-inactive'}>{account.estado}</small></span></button>)}</div>
      </section>
      <aside className="admin-detail card">{editing ? <form onSubmit={save}><h2>{editing === 'new' ? 'Crear cuenta' : 'Modificar usuario'}</h2><AdminUserForm form={form} update={update} creating={editing === 'new'} busy={busy} /><div className="detail-actions"><button className="button" disabled={busy}>{editing === 'new' ? 'Crear cuenta' : 'Guardar cambios'}</button><button type="button" className="button button-outline dark-outline" onClick={() => setEditing(null)}>Cancelar</button></div></form>
        : selected ? <><span className="eyebrow">Ficha de usuario</span><h2>{selected.nombre} {selected.apellidos}</h2><dl className="user-details"><dt>Identificación</dt><dd>{selected.identificacion}</dd><dt>Correo</dt><dd>{selected.correo}</dd><dt>País</dt><dd>{selected.pais}</dd><dt>Ciudad</dt><dd>{selected.ciudad}</dd><dt>Dirección</dt><dd>{selected.direccionResidencia || '—'}</dd><dt>Teléfono</dt><dd>{selected.telefono}</dd><dt>Rol</dt><dd>{roles[selected.rol] || selected.rol || 'Sin asignar'}</dd><dt>Estado</dt><dd>{selected.estado}</dd></dl>{!selected.rol && <><label className="field">Asignar rol a esta cuenta<select value={roleToAssign} onChange={(e) => setRoleToAssign(e.target.value)}><option value="">Selecciona el rol</option>{Object.entries(roles).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label><button className="button" disabled={busy || !roleToAssign} onClick={assignRole}>Asignar rol</button></>}<div className="detail-actions"><button className="button" onClick={() => startEdit(selected)}>Modificar datos</button>{selected.estado === 'ACTIVO' && <button className="button danger" disabled={busy} onClick={() => deactivate(selected)}>Desactivar</button>}</div></>
        : <div className="empty-detail"><h2>Detalle del usuario</h2><p className="lead">Selecciona una cuenta de la lista para consultar su ficha.</p></div>}</aside></div>
    </main>
  </div>;
}

function AdminUserForm({ form, update, creating, busy }) {
  return <>
    <div className="admin-form-grid"><Field label="Nombre" name="nombre" value={form.nombre} onChange={update} /><Field label="Apellidos" name="apellidos" value={form.apellidos} onChange={update} /><Field label="Identificación" name="identificacion" value={form.identificacion} onChange={update} /><Field label="Correo electrónico" name="correo" type="email" value={form.correo} onChange={update} /><Field label="País · código numérico" name="pais" type="number" min="1" value={form.pais} onChange={update} /><Field label="Ciudad" name="ciudad" value={form.ciudad} onChange={update} /><Field label="Dirección · opcional" name="direccionResidencia" value={form.direccionResidencia} onChange={update} required={false} /><Field label="Teléfono" name="telefono" type="tel" value={form.telefono} onChange={update} />
      {creating && <><Field label="Contraseña inicial" name="contrasenia" type="password" value={form.contrasenia} onChange={update} /><label className="field">Rol<select name="rol" value={form.rol || 'CLIENTE'} onChange={update}>{Object.entries(roles).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label></>}
    </div>
  </>;
}

export default function App() {
  const [route, setRoute] = useState(currentRoute);
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const updateRoute = () => {
      setRoute(currentRoute()); setError('');
      const queuedMessage = sessionStorage.getItem('chibcha-auth-message');
      setMessage(queuedMessage || '');
      sessionStorage.removeItem('chibcha-auth-message');
    };
    window.addEventListener('hashchange', updateRoute);
    window.addEventListener('popstate', updateRoute);
    fetch('/api/auth/me', { credentials: 'include' }).then((response) => response.status === 204 ? null : response.json()).then(setUser).catch(() => {});
    return () => { window.removeEventListener('hashchange', updateRoute); window.removeEventListener('popstate', updateRoute); };
  }, []);

  const invoke = async (action) => {
    setBusy(true); setMessage(''); setError('');
    try { return await action(); }
    catch (failure) { setError(failure.message || 'No fue posible completar la solicitud.'); return null; }
    finally { setBusy(false); }
  };

  const login = (form) => invoke(async () => {
    const account = await post('/api/auth/login', form);
    setUser(account); setMessage(''); go(`panel/${account.rol.toLowerCase()}`);
  });
  const register = (form) => invoke(async () => {
    await post('/api/auth/registro', { ...form, pais: Number(form.pais) });
    sessionStorage.setItem('chibcha-auth-message', 'Tu cuenta de cliente fue creada. Ya puedes iniciar sesión.');
    go('login');
  });
  const authAction = (endpoint, body) => invoke(async () => {
    const response = await post(`/api/auth/${endpoint}`, body);
    setMessage(response?.mensaje || 'La solicitud fue recibida.');
  });
  const logout = () => invoke(async () => {
    await post('/api/auth/logout', {}); setUser(null); go('inicio');
  });
  const authRoute = ['login', 'registro', 'recuperar', 'restablecer'].includes(route);

  if (route.startsWith('panel') && user) return <SessionPanel user={user} onLogout={logout} />;
  if (authRoute) return <AuthPanel route={route} onRoute={(target, body) => body ? authAction(target, body) : go(target)} onLogin={login} onRegister={register} busy={busy} message={message} error={error} />;
  return <Landing user={user} onLogin={() => go('login')} onRegister={() => go('registro')} onLogout={logout} />;
}
