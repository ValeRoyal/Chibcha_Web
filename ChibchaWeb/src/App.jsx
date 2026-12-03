import { useEffect, useState } from 'react';
import { PublicLandingTemplate } from './presentation/PublicLandingTemplate.jsx';
import { AdministratorPresentation, CustomerPresentation, DistributorAnalystPresentation, DistributorPresentation, DomainAnalystPresentation, SupportPresentation } from './presentation/PresentationWorkspaces.jsx';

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
  if (user.rol === 'ADMINISTRADOR_DE_USUARIOS') return <AdministratorPresentation user={user} onLogout={onLogout} userManagement={<AdminUsersPanel user={user} onLogout={onLogout} embedded />} />;
  if (user.rol === 'CLIENTE') return <CustomerPresentation user={user} onLogout={onLogout} />;
  if (user.rol === 'ANALISTA_DE_DOMINIOS') return <DomainAnalystPresentation user={user} onLogout={onLogout} />;
  if (user.rol === 'ANALISTA_DE_DISTRIBUIDORES') return <DistributorAnalystPresentation user={user} onLogout={onLogout} />;
  if (user.rol === 'DISTRIBUIDOR') return <DistributorPresentation user={user} onLogout={onLogout} />;
  if (user.rol === 'SOPORTE_TECNICO') return <SupportPresentation user={user} onLogout={onLogout} />;
  return <main className="auth-page"><section className="form-card session-card"><span className="eyebrow">Sesión iniciada</span><h1>Bienvenida/o, {user.nombre}</h1><p className="lead">Tu cuenta tiene el rol <strong>{roles[user.rol] || user.rol}</strong>.</p><p>El panel de este perfil se incorporará con el módulo correspondiente.</p><button className="button full form-submit" onClick={onLogout}>Cerrar sesión</button><a className="lk" href="/" onClick={(event) => { event.preventDefault(); window.location.href = '/'; }}>Volver al sitio público</a></section></main>;
}

function AdminUsersPanel({ user, onLogout, embedded = false }) {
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

  return <div className={`admin-page${embedded ? ' admin-users-embedded' : ''}`}>
    <header className="admin-header"><div className="wrap admin-header-inner"><a className="brand" href="/" onClick={(event) => { event.preventDefault(); window.location.href = '/'; }}>ChibchaWEB</a><div className="admin-account"><span>{user.nombre} · {roles[user.rol]}</span><button className="button button-outline" onClick={onLogout}>Cerrar sesión</button></div></div></header>
    <main className={`admin-main${embedded ? '' : ' wrap'}`}><div className="admin-title"><div><span className="eyebrow">Administración</span><h1>Gestión de usuarios</h1><p className="lead">Consulta perfiles y administra las cuentas registradas.</p></div><button className="button" onClick={startCreate}>Crear usuario</button></div>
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
  if (route.startsWith('panel') && user) return <SessionPanel user={user} onLogout={logout} />;
  if (route === 'restablecer') return <AuthPanel route={route} onRoute={(target, body) => body ? authAction(target, body) : go(target)} onLogin={login} onRegister={register} busy={busy} message={message} error={error} />;
  return <PublicLandingTemplate route={route} user={user} onLogin={login} onRegister={register}
    onRecover={(body) => authAction('recuperacion', body)} message={message} error={error} />;
}
