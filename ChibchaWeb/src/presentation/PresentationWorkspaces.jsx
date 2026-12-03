import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ReferenceTemplate } from './ReferenceTemplate.jsx';
import { presentationTemplates as templates } from './templates.js';
import { ProfileEditor } from '../ProfileEditor.jsx';

async function api(url, method = 'GET', body) {
  const response = await fetch(url, { method, credentials: 'include', headers: body === undefined ? {} : { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.mensaje || `La solicitud falló (${response.status}).`);
  return data;
}

function usePortalHosts(rootRef, selectors) {
  const [hosts, setHosts] = useState({});
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const result = {};
    for (const [key, selector] of Object.entries(selectors)) {
      let target = root.querySelector(selector);
      if (!target) {
        const parent = root.querySelector('.view.on, main, .main') || root;
        target = root.ownerDocument.createElement('div');
        target.id = `react-${key}`;
        parent.appendChild(target);
      }
      result[key] = target;
    }
    setHosts(result);
  }, []);
  return hosts;
}

function showView(root, key, roleNav = key) {
  if (!root) return;
  root.querySelectorAll('.view').forEach((view) => view.classList.toggle('on', view.id === `v-${key}` || view.id === `v${key}`));
  root.querySelectorAll('.nav').forEach((button) => button.classList.toggle('act', (button.dataset.go || button.dataset.nav) === roleNav));
  root.querySelectorAll('.nv').forEach((button) => {
    const active = button.dataset.v === roleNav;
    if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
}

function handleTemplateChrome(root, button, onLogout) {
  if (!root || !button) return false;
  if (button.id === 'avb') {
    root.querySelector('#menu')?.classList.toggle('on');
    return true;
  }
  if (button.id === 'tog') {
    root.querySelector('#side')?.classList.toggle('col');
    return true;
  }
  if (button.closest('#menu') && button.textContent.trim().toLocaleLowerCase('es-CO') === 'cerrar sesión') {
    onLogout();
    return true;
  }
  return false;
}

function flash(root, message, isError = false) {
  if (!root || !message) return;
  const toast = root.querySelector('#toast, #ts, .toast');
  if (toast) {
    toast.textContent = message;
    toast.classList.add('on', 'show');
    toast.classList.toggle('error', isError);
    window.setTimeout(() => toast.classList.remove('on', 'show'), 4500);
  }
}

function fmtDate(value) {
  return value ? new Date(value).toLocaleDateString('es-CO') : '—';
}

function receiptTemplate(receipt) {
  const money = `${Number(receipt.valor).toLocaleString('es-CO')} COP`;
  return templates.receipt
    .replaceAll('REC-000204', receipt.id)
    .replaceAll('22 jul. 2026', fmtDate(receipt.fechaEmision))
    .replaceAll('SOL-0014', 'No disponible en los datos del recibo')
    .replaceAll('miportal.com.co', receipt.dominio || 'No disponible')
    .replaceAll('Registro de dominio y hosting trimestral Chibcha-Platino', receipt.concepto || 'Concepto no disponible')
    .replaceAll('$538.879 COP', money)
    .replaceAll('Confirmado', statusLabel(receipt.estado))
    .replaceAll('Pago con Tarjeta · Mastercard •••• 0007', 'Medio de pago no asociado en el modelo persistido')
    .replaceAll('Pago registrado correctamente', `Estado del recibo: ${statusLabel(receipt.estado)}`);
}

function statusLabel(value) {
  return ({ EN_PROCESO: 'En proceso', ABIERTO: 'Abierto', RESPONDIDO: 'Respondido', CERRADO: 'Cerrado', ACEPTADA: 'Aceptada', RECHAZADA: 'Rechazada', PAGADO: 'Pagado', PENDIENTE: 'Pendiente', FALLIDO: 'Fallido', ENVIADO: 'Enviado' })[value] || value || '—';
}

function statusClass(value) {
  return ({ EN_PROCESO: 'Enproceso', ABIERTO: 'Abierto', RESPONDIDO: 'Resuelto', CERRADO: 'Cerrado', ACEPTADA: 'Aceptado', RECHAZADA: 'Rechazado' })[value] || '';
}

function roleTemplate(source, user) {
  const displayName = `${user?.nombre || ''} ${user?.apellidos || ''}`.trim();
  const initials = `${user?.nombre?.[0] || ''}${user?.apellidos?.[0] || ''}`.toLocaleUpperCase('es-CO');
  const examples = [
    ['Camila Torres', 'Camila', 'USR-0007', 'CT'],
    ['Valeria Sánchez', 'Valeria', 'USR-0256', 'VS'],
    ['Daniela Ruiz', 'Daniela', 'USR-0148', 'DR'],
    ['Camilo Rojas', 'Camilo', 'DIS-00482', 'CR'],
    ['Laura Gómez', 'Laura', 'EMP-0217', 'LG'],
  ];
  let result = source;
  examples.forEach(([name, first, account, initialsExample]) => {
    result = result.replaceAll(name, displayName || 'Usuario');
    result = result.replaceAll(`Bienvenida, ${first}`, `Bienvenida, ${user?.nombre || 'Usuario'}`);
    result = result.replaceAll(account, '');
    result = result.replaceAll(`>${initialsExample}<`, `>${initials || 'U'}<`);
  });
  result = result.replaceAll('<b> · ', '<b>').replaceAll(' · </', '</');
  result = result.replaceAll('camilo.rojas@distribuidor.co', user?.correo || '');
  result = result.replaceAll('laura.gomez@chibchaweb.co', user?.correo || '');
  result = result.replaceAll('Menos de 100 dominios', 'Hasta 100 dominios');
  result = result.replaceAll('Más de 100 dominios', 'Desde 101 dominios');
  result = result.replaceAll('Revisar las comisiones calculadas por el sistema.', 'Consultar categoría y porcentaje registrados.');
  result = result.replaceAll('Generar los cheques correspondientes al pago de esas comisiones.', 'Consultar los cheques persistidos para cada distribuidor.');
  result = result.replaceAll('Revise distribuidores, comisiones y cheques.', 'Consulte distribuidores y revise la categoría, el porcentaje y los cheques registrados.');
  return result;
}

function CustomerRequestForm({ transfer, initialName, onSubmit, onCancel, busy }) {
  const [form, setForm] = useState({ nombreDominio: initialName || '', planHosting: '', plataforma: '', periodicidad: '' });
  useEffect(() => { if (initialName) setForm((current) => ({ ...current, nombreDominio: initialName })); }, [initialName]);
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  return <form className="react-domain-form" onSubmit={(event) => { event.preventDefault(); onSubmit({ ...form, tipo: transfer ? 'TRANSFERENCIA' : 'REGISTRO' }); }}>
    <div className="two">
      <label className="f">Nombre del dominio<input name="nombreDominio" value={form.nombreDominio} onChange={update} placeholder="midominio.com" required /></label>
      <label className="f">Paquete de hosting<select name="planHosting" value={form.planHosting} onChange={update} required><option value="">Selecciona un paquete</option><option value="PLATINO">Chibcha-Platino</option><option value="PLATA">Chibcha-Plata</option><option value="ORO">Chibcha-Oro</option></select></label>
      <label className="f">Plataforma<select name="plataforma" value={form.plataforma} onChange={update} required><option value="">Selecciona una plataforma</option><option value="WINDOWS">Windows</option><option value="UNIX">Unix</option></select></label>
      <label className="f">Periodicidad de pago<select name="periodicidad" value={form.periodicidad} onChange={update} required><option value="">Selecciona una periodicidad</option><option value="MENSUAL">Mensual</option><option value="TRIMESTRAL">Trimestral</option><option value="SEMESTRAL">Semestral</option><option value="ANUAL">Anual</option></select></label>
    </div>
    {transfer && <p className="hint">La solicitud queda registrada para revisión del analista de dominios.</p>}
    <div className="fb"><button className="btn" type="button" onClick={onCancel}>Cancelar</button><button className="add" disabled={busy}>{busy ? 'Enviando…' : 'Enviar solicitud'}</button></div>
  </form>;
}

function StandaloneRequestView({ transfer, initialName, onSubmit, onCancel, busy }) {
  const rootRef = useRef(null);
  const [host, setHost] = useState(null);
  useEffect(() => {
    const reference = rootRef.current;
    if (!reference) return;
    const view = reference.parentElement;
    const previous = [...view.children].filter((child) => child !== reference).map((child) => [child, child.style.display]);
    previous.forEach(([child]) => { child.style.display = 'none'; });
    const formRoot = reference.querySelector('#root') || reference;
    const slot = reference.ownerDocument.createElement('div');
    slot.className = 'react-domain-form-slot';
    formRoot.appendChild(slot);
    setHost(slot);
    return () => { slot.remove(); previous.forEach(([child, display]) => { child.style.display = display; }); };
  }, []);
  return <><ReferenceTemplate source={transfer ? templates.transferDomain : templates.newDomain} rootRef={rootRef} />
    {host && createPortal(<CustomerRequestForm transfer={transfer} initialName={initialName} onSubmit={onSubmit} onCancel={onCancel} busy={busy} />, host)}
  </>;
}

function ReceiptTemplateView({ receipt }) {
  const rootRef = useRef(null);
  useEffect(() => {
    const reference = rootRef.current;
    if (!reference) return;
    const view = reference.parentElement;
    const previous = [...view.children].filter((child) => child !== reference).map((child) => [child, child.style.display]);
    previous.forEach(([child]) => { child.style.display = 'none'; });
    return () => previous.forEach(([child, display]) => { child.style.display = display; });
  }, []);
  return <ReferenceTemplate className="receipt-template" source={receiptTemplate(receipt)} rootRef={rootRef} />;
}

function ProfileFields({ profile, editing, values, onChange }) {
  const fields = [['nombre', 'Nombre'], ['apellidos', 'Apellidos'], ['identificacion', 'Número de identificación'], ['correo', 'Correo electrónico'], ['telefono', 'Teléfono'], ['pais', 'País · código numérico'], ['ciudad', 'Ciudad'], ['direccionResidencia', 'Dirección']];
  return <div className="react-profile-grid">{fields.map(([key, label]) => <label className="f" key={key}>{label}<input name={key} value={values[key] ?? profile?.[key] ?? ''} onChange={onChange} disabled={!editing} /></label>)}</div>;
}

function profileHost(root, selector) {
  let host = root.querySelector(selector);
  if (!host) { host = root.ownerDocument.createElement('div'); host.id = 'react-profile-host'; host.className = 'react-profile-host'; root.querySelector('#v-perfil')?.appendChild(host); }
  return host;
}

function TemplateProfilePortal({ rootRef }) {
  const [host, setHost] = useState(null);
  useEffect(() => {
    if (!rootRef.current) return;
    const target = profileHost(rootRef.current, '#react-profile-host');
    const view = target.parentElement;
    const previous = [...view.children].filter((child) => child !== target).map((child) => [child, child.style.display]);
    previous.forEach(([child]) => { child.style.display = 'none'; });
    setHost(target);
    return () => previous.forEach(([child, display]) => { child.style.display = display; });
  }, []);
  return host ? createPortal(<ProfileEditor />, host) : null;
}

export function DomainAnalystPresentation({ user, onLogout }) {
  const rootRef = useRef(null);
  const hosts = usePortalHosts(rootRef, { queue: '#queue', detail: '#v-detalle', modal: '#mb' });
  const [rows, setRows] = useState([]); const [selected, setSelected] = useState(null);
  const [decision, setDecision] = useState(''); const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const refresh = async () => { setLoading(true); try { setRows(await api('/api/analista/dominios/solicitudes')); } finally { setLoading(false); } };
  useEffect(() => { refresh().catch((e) => setError(e.message)); }, []);
  const navigate = (key) => {
    if (key === 'salir') { onLogout(); return; }
    const destination = key === 'editar' ? 'perfil' : key;
    showView(rootRef.current, destination, destination);
  };
  const handleClick = async (event) => {
    const button = event.target.closest('button'); if (!button) return;
    if (handleTemplateChrome(rootRef.current, button, onLogout)) return;
    if (button.dataset.go) { event.preventDefault(); navigate(button.dataset.go); return; }
    if (button.dataset.open) { try { setSelected(await api(`/api/analista/dominios/solicitudes/${button.dataset.open}`)); navigate('detalle'); } catch (e) { setError(e.message); } return; }
    if (button.dataset.decision) { setDecision(button.dataset.decision); rootRef.current.querySelector('#modal')?.classList.add('on'); return; }
    if (button.dataset.confirmDecision) {
      try { await api(`/api/analista/dominios/solicitudes/${selected.id}/decision`, 'PATCH', { estado: decision }); await refresh(); setSelected(null); setDecision(''); rootRef.current.querySelector('#modal')?.classList.remove('on'); navigate('solicitudes'); }
      catch (e) { setError(e.message); }
      return;
    }
    if (button.dataset.cancelDecision !== undefined) { setDecision(''); rootRef.current.querySelector('#modal')?.classList.remove('on'); }
  };
  const queue = <>{error && <p className="error">{error}</p>}{loading ? <p className="ph">Cargando solicitudes…</p> : rows.length ? rows.map((item) => <article className="tk" key={item.id}><div><span className="tid">{item.id.slice(0, 8)}</span><h3>{item.dominio}</h3><p>Cliente: {item.nombreCliente} · Creada: {fmtDate(item.fechaCreacion)}</p></div><div className="rt"><span className={`b es-${statusClass(item.estado)}`}>{statusLabel(item.estado)}</span><span className="b">{item.tipo === 'TRANSFERENCIA' ? 'Traslado' : 'Registro'}</span><button className="btn sm" onClick={async () => { try { setSelected(await api(`/api/analista/dominios/solicitudes/${item.id}`)); navigate('detalle'); } catch (e) { setError(e.message); } }}>Consultar detalle de solicitud</button></div></article>) : <p className="ph">No hay solicitudes de dominio registradas.</p>}</>;
  const detail = selected && <section className="view-detail"><button className="back" onClick={() => navigate('solicitudes')}>← Volver a Solicitudes de dominio</button><div className="dh"><h1>{selected.dominio}</h1><div className="bd"><span className="b">{selected.tipo === 'TRANSFERENCIA' ? 'Traslado' : 'Registro'}</span><span className={`b es-${statusClass(selected.estado)}`}>{statusLabel(selected.estado)}</span></div></div><div className="info"><h2>Información de la solicitud</h2><p>Identificador: {selected.id}</p><p>Tipo: {selected.tipo}</p><p>Estado actual: {statusLabel(selected.estado)}</p><p>Fecha: {fmtDate(selected.fechaCreacion)}</p><h2>Información del dominio</h2><p>{selected.dominio} · {selected.plataforma} · {selected.plan} · {selected.periodicidad}</p><h2>Información del cliente</h2><p>{selected.nombreCliente} · {selected.correoCliente}</p></div>{selected.estado === 'EN_PROCESO' ? <div className="actbar"><button className="btn sec" onClick={() => { setDecision('RECHAZADA'); rootRef.current.querySelector('#modal')?.classList.add('on'); }}>Rechazar solicitud</button><button className="btn gr" onClick={() => { setDecision('ACEPTADA'); rootRef.current.querySelector('#modal')?.classList.add('on'); }}>Aceptar solicitud</button></div> : <p className="nt">Esta solicitud ya tiene un estado definitivo y no admite otra decisión.</p>}<p className="hint">La decisión actualiza el estado de la solicitud. El procesamiento de cobro no está conectado a un medio de pago en esta versión.</p></section>;
  return <><ReferenceTemplate className="role-shell" source={roleTemplate(templates.domainAnalyst, user)} rootRef={rootRef} onClick={handleClick} />
    {hosts.queue && createPortal(queue, hosts.queue)}{hosts.detail && createPortal(detail, hosts.detail)}
    {hosts.modal && decision && createPortal(<div className="modal-card"><h3>{decision === 'ACEPTADA' ? 'Aceptar solicitud' : 'Rechazar solicitud'}</h3><p>{selected?.dominio} · {selected?.nombreCliente}</p><p>Confirma el cambio del estado de la solicitud.</p><button className="btn sec" onClick={() => { setDecision(''); rootRef.current.querySelector('#modal')?.classList.remove('on'); }}>Cancelar</button><button className="btn" onClick={async () => { try { await api(`/api/analista/dominios/solicitudes/${selected.id}/decision`, 'PATCH', { estado: decision }); await refresh(); setSelected(null); setDecision(''); rootRef.current.querySelector('#modal')?.classList.remove('on'); navigate('solicitudes'); } catch (e) { setError(e.message); } }}>Confirmar</button></div>, hosts.modal)}
    <TemplateProfilePortal rootRef={rootRef} />
  </>;
}

export function SupportPresentation({ user, onLogout, administrator = false }) {
  const rootRef = useRef(null); const base = administrator ? '/api/admin/tickets' : '/api/soporte/tickets';
  const hosts = usePortalHosts(rootRef, { queue: '#queue', detail: '#v-detalle' });
  const [rows, setRows] = useState([]); const [selected, setSelected] = useState(null); const [error, setError] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const refresh = async () => { setLoading(true); try { setRows(await api(base)); } finally { setLoading(false); } };
  useEffect(() => { refresh().catch((e) => setError(e.message)); }, [base]);
  const navigate = (key) => { if (key === 'salir') { onLogout(); return; } showView(rootRef.current, key, key); };
  const update = async (path, method, body) => { const value = await api(`${base}/${selected.id}/${path}`, method, body); setSelected(value); await refresh(); };
  const openTicket = async (id) => { try { setSelected(await api(`${base}/${id}`)); navigate('detalle'); } catch (e) { setError(e.message); } };
  const updateTicketField = async (action) => { try {
    if (action === 'prioridad') await update('prioridad', 'PATCH', { prioridad: rootRef.current.querySelector('#priority-select').value });
    if (action === 'estado') await update('estado', 'PATCH', { estado: rootRef.current.querySelector('#state-select').value });
    if (action === 'nivel') await update('nivel', 'PATCH', { nivel: rootRef.current.querySelector('#level-select').value });
  } catch (e) { setError(e.message); } };
  const handleClick = async (event) => {
    const button = event.target.closest('button'); if (!button) return;
    if (handleTemplateChrome(rootRef.current, button, onLogout)) return;
    if (button.dataset.go) { event.preventDefault(); navigate(button.dataset.go); return; }
    if (button.dataset.ticket) { try { setSelected(await api(`${base}/${button.dataset.ticket}`)); navigate('detalle'); } catch (e) { setError(e.message); } return; }
    const action = button.dataset.ticketAction;
    if (action === 'prioridad') { try { await update('prioridad', 'PATCH', { prioridad: rootRef.current.querySelector('#priority-select').value }); } catch (e) { setError(e.message); } }
    if (action === 'estado') { try { await update('estado', 'PATCH', { estado: rootRef.current.querySelector('#state-select').value }); } catch (e) { setError(e.message); } }
    if (action === 'nivel') { try { await update('nivel', 'PATCH', { nivel: rootRef.current.querySelector('#level-select').value }); } catch (e) { setError(e.message); } }
  };
  const handleSubmit = async (event) => {
    if (event.target.id !== 'react-ticket-comment') return;
    event.preventDefault(); try { await update('comentarios', 'POST', { contenido: comment }); setComment(''); } catch (e) { setError(e.message); }
  };
  const queue = <>{error && <p className="error">{error}</p>}{loading ? <p className="ph">Cargando tickets…</p> : rows.length ? rows.map((item) => <article className="tk" key={item.id}><div><span className="tid">{item.id.slice(0, 8)}</span><h3>{item.asunto}</h3><p>{item.correoCliente} · {fmtDate(item.fechaCreacion)}</p></div><div className="rt"><span className={`b pr-${item.prioridad[0] + item.prioridad.slice(1).toLowerCase()}`}>{item.prioridad}</span><span className={`b es-${statusClass(item.estado)}`}>{statusLabel(item.estado)}</span><button className="btn sm" onClick={() => openTicket(item.id)}>Consultar detalle del ticket</button></div></article>) : <p className="ph">No hay tickets pendientes para este nivel de atención.</p>}</>;
  const detail = selected && <section className="detail-ticket"><button className="back" onClick={() => navigate('tickets')}>← Volver a Tickets</button><h1>{selected.asunto}</h1><p>{selected.descripcion}</p><div className="info"><span>Cliente: {selected.correoCliente}</span><span>Estado: {statusLabel(selected.estado)}</span><span>Prioridad: {selected.prioridad}</span><span>Nivel: {selected.nivel}</span></div><h2>Historial del ticket</h2>{selected.historial?.map((entry) => <article className="history-entry" key={entry.id}><strong>{entry.autor}</strong><p>{entry.contenido}</p><small>{fmtDate(entry.fecha)} · {entry.tipo}</small></article>)}
    {!administrator && <><h2>Acciones</h2><div className="ticket-actions"><label>Asignar prioridad<select id="priority-select" defaultValue={selected.prioridad}>{['BAJA', 'MEDIA', 'ALTA'].map((x) => <option key={x}>{x}</option>)}</select></label><button className="btn" onClick={() => updateTicketField('prioridad')}>Guardar prioridad</button><label>Cambiar estado<select id="state-select" defaultValue={selected.estado}>{['ABIERTO', 'EN_PROCESO', 'RESPONDIDO', 'CERRADO'].map((x) => <option key={x}>{x}</option>)}</select></label><button className="btn" onClick={() => updateTicketField('estado')}>Guardar estado</button><label>Escalar ticket<select id="level-select" defaultValue={selected.nivel}>{['SOPORTE_TECNICO', 'ADMINISTRADOR_DE_USUARIOS', 'EXTERNO'].map((x) => <option key={x}>{x}</option>)}</select></label><button className="btn" onClick={() => updateTicketField('nivel')}>Actualizar nivel</button><form id="react-ticket-comment" onSubmit={handleSubmit}><label>Registrar comentario<textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} required /></label><button className="btn">Registrar comentario</button></form></div></>}
    </section>;
  return <><ReferenceTemplate className="role-shell" source={roleTemplate(templates.support, user)} rootRef={rootRef} onClick={handleClick} />
    {hosts.queue && createPortal(queue, hosts.queue)}{hosts.detail && createPortal(detail, hosts.detail)}
    <TemplateProfilePortal rootRef={rootRef} />
  </>;
}

export function DistributorPresentation({ user, onLogout }) {
  const rootRef = useRef(null); const [summary, setSummary] = useState(null); const [error, setError] = useState('');
  useEffect(() => { api('/api/distribuidor/resumen').then(setSummary).catch((e) => setError(e.message)); }, []);
  useEffect(() => {
    const root = rootRef.current; if (!root || !summary) return;
    const d = summary.distribuidor;
    const put = (id, value) => { const el = root.querySelector(`#${id}`); if (el) el.textContent = value; };
    put('n', d.cantidadDominiosAdministrados); put('cat', d.categoria); put('pc', `${Number(d.porcentajeComision * 100).toFixed(0)}%`);
    const premium = d.categoria === 'PREMIUM';
    root.querySelector('#cat')?.classList.toggle('prem', premium);
    root.querySelector('#r-b')?.classList.toggle('cur', !premium);
    root.querySelector('#r-p')?.classList.toggle('cur', premium);
  }, [summary]);
  const handleClick = (event) => { const button = event.target.closest('button'); if (!button) return; if (handleTemplateChrome(rootRef.current, button, onLogout)) return; if (button.dataset.go) { event.preventDefault(); const key = button.dataset.go; if (key === 'salir') onLogout(); else if (key === 'dominios' || key === 'categoria') rootRef.current.querySelector(key === 'dominios' ? '#c-dominios' : '#c-categoria')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); else showView(rootRef.current, key, key); } };
  return <><ReferenceTemplate className="role-shell" source={roleTemplate(templates.distributor, user)} rootRef={rootRef} onClick={handleClick} />
    {error && rootRef.current && createPortal(<p className="error">{error}</p>, rootRef.current.querySelector('#v-inicio'))}
    {summary && rootRef.current && createPortal(<section className="card"><h2>Cheques generados</h2>{summary.cheques.length ? summary.cheques.map((cheque) => <article className="user-row" key={cheque.id}><span>{cheque.documento} · {cheque.periodo}</span><strong>{Number(cheque.valor).toLocaleString('es-CO')} COP · {cheque.estado}</strong></article>) : <p className="ph">No hay cheques registrados.</p>}</section>, rootRef.current.querySelector('#v-inicio'))}
    <TemplateProfilePortal rootRef={rootRef} />
  </>;
}

export function DistributorAnalystPresentation({ user, onLogout }) {
  const rootRef = useRef(null); const hosts = usePortalHosts(rootRef, { list: '#tb', detail: '#v-detalle' });
  const [rows, setRows] = useState([]); const [selected, setSelected] = useState(null); const [query, setQuery] = useState(''); const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => { api('/api/analista/distribuidores').then(setRows).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, []);
  const click = async (event) => { const button = event.target.closest('button'); if (!button) return; if (handleTemplateChrome(rootRef.current, button, onLogout)) return; if (button.dataset.go) { event.preventDefault(); if (button.dataset.go === 'salir') onLogout(); else showView(rootRef.current, button.dataset.go, button.dataset.go); return; } if (button.dataset.distributor) { try { setSelected(await api(`/api/analista/distribuidores/${button.dataset.distributor}/cheques`)); showView(rootRef.current, 'detalle', 'dist'); } catch (e) { setError(e.message); } } };
  const filtered = rows.filter((row) => `${row.nombre} ${row.apellidos} ${row.correo} ${row.identificacion}`.toLowerCase().includes(query.toLowerCase()));
  return <><ReferenceTemplate className="role-shell" source={roleTemplate(templates.distributorAnalyst, user)} rootRef={rootRef} onClick={click} onChange={(event) => { if (event.target.id === 'q') setQuery(event.target.value); }} />
    {hosts.list && createPortal(<>{error && <p className="error">{error}</p>}{loading ? <p className="ph">Cargando distribuidores…</p> : filtered.length ? filtered.map((row) => <article className="tk" key={row.id}><div><h3>{row.nombre} {row.apellidos}</h3><p>{row.identificacion} · {row.correo}</p></div><div className="rt"><span>{row.cantidadDominiosAdministrados} dominios · {row.categoria}</span><button className="btn sm" onClick={async () => { try { setSelected(await api(`/api/analista/distribuidores/${row.id}/cheques`)); showView(rootRef.current, 'detalle', 'dist'); } catch (e) { setError(e.message); } }}>Mostrar detalle</button></div></article>) : <p className="ph">No se encontraron distribuidores.</p>}</>, hosts.list)}
    {hosts.detail && selected && createPortal(<section className="detail-ticket"><button className="back" onClick={() => showView(rootRef.current, 'dist', 'dist')}>← Volver a Consultar distribuidores</button><h1>{selected.distribuidor.nombre} {selected.distribuidor.apellidos}</h1><dl className="user-details"><dt>Identificación</dt><dd>{selected.distribuidor.identificacion}</dd><dt>Correo</dt><dd>{selected.distribuidor.correo}</dd><dt>Dominios administrados</dt><dd>{selected.distribuidor.cantidadDominiosAdministrados}</dd><dt>Categoría</dt><dd>{selected.distribuidor.categoria}</dd><dt>Comisión</dt><dd>{Number(selected.distribuidor.porcentajeComision * 100).toFixed(0)}%</dd></dl><h2>Cheques generados</h2>{selected.cheques.length ? selected.cheques.map((c) => <article className="user-row" key={c.id}>{c.documento} · {c.periodo} · {Number(c.valor).toLocaleString('es-CO')} COP · {c.estado}</article>) : <p className="ph">No hay cheques asociados.</p>}<p className="hint">Se muestran cheques persistidos. El modelo actual no relaciona distribuidores con dominios o recibos.</p></section>, hosts.detail)}
    <TemplateProfilePortal rootRef={rootRef} />
  </>;
}

function AdminTicketsModule({ rootRef }) {
  const hosts = usePortalHosts(rootRef, { list: '#v-tickets', detail: '#v-ticket' });
  const [tickets, setTickets] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => { api('/api/admin/tickets').then(setTickets).catch((failure) => setError(failure.message)).finally(() => setLoading(false)); }, []);
  const open = async (id) => {
    try {
      setSelected(await api(`/api/admin/tickets/${id}`));
      showView(rootRef.current, 'ticket', 'tickets');
    } catch (failure) { setError(failure.message); }
  };
  const list = <section className="admin-ticket-module"><div className="admin-ticket-heading"><div><h1>Tickets pendientes de gestión administrativa</h1><p>Consulta los tickets asignados al módulo de administración.</p></div><span>{loading ? 'Cargando…' : `${tickets.length} tickets`}</span></div>{error && <p className="admin-ticket-error">{error}</p>}{loading ? <p>Cargando tickets…</p> : tickets.length ? <div className="admin-ticket-list">{tickets.map((ticket) => <article className="admin-ticket-row" key={ticket.id}><div className="admin-ticket-copy"><span className="admin-ticket-id">{ticket.id.slice(0, 8)}</span><h2>{ticket.asunto}</h2><p>{ticket.correoCliente} · {fmtDate(ticket.fechaCreacion)}</p></div><div className="admin-ticket-meta"><span>{statusLabel(ticket.estado)}</span><span>{ticket.prioridad}</span><button className="admin-ticket-action" onClick={() => open(ticket.id)}>Consultar detalle</button></div></article>)}</div> : !error && <p className="admin-ticket-empty">No hay tickets asignados al módulo de administración.</p>}</section>;
  const detail = selected && <section className="admin-ticket-module admin-ticket-detail"><button className="admin-ticket-back" onClick={() => showView(rootRef.current, 'tickets', 'tickets')}>← Volver a tickets</button><span className="admin-ticket-id">{selected.id}</span><h1>{selected.asunto}</h1><p>{selected.descripcion}</p><dl><dt>Cliente</dt><dd>{selected.correoCliente}</dd><dt>Estado</dt><dd>{statusLabel(selected.estado)}</dd><dt>Prioridad</dt><dd>{selected.prioridad}</dd><dt>Nivel asignado</dt><dd>{selected.nivel}</dd></dl><h2>Historial del ticket</h2>{selected.historial?.length ? selected.historial.map((entry) => <article className="admin-ticket-history" key={entry.id}><strong>{entry.autor}</strong><p>{entry.contenido}</p><small>{fmtDate(entry.fecha)} · {entry.tipo}</small></article>) : <p>No hay entradas en el historial.</p>}</section>;
  return <>{hosts.list && createPortal(list, hosts.list)}{hosts.detail && createPortal(detail, hosts.detail)}</>;
}

export function AdministratorPresentation({ user, onLogout, userManagement }) {
  const rootRef = useRef(null); const hosts = usePortalHosts(rootRef, { users: '#v-usuarios' });
  const click = (event) => { const button = event.target.closest('button'); if (!button || handleTemplateChrome(rootRef.current, button, onLogout)) return; const key = button.dataset.go; if (!key) return; event.preventDefault(); if (key === 'salir') onLogout(); else showView(rootRef.current, ['crear', 'usuarios', 'modificar', 'usuario'].includes(key) ? 'usuarios' : ['gestionar', 'registrar', 'ticket'].includes(key) ? 'tickets' : key, key); };
  return <><ReferenceTemplate className="role-shell" source={roleTemplate(templates.administrator, user)} rootRef={rootRef} onClick={click} />
    {hosts.users && createPortal(userManagement, hosts.users)}
    <AdminTicketsModule rootRef={rootRef} />
    <TemplateProfilePortal rootRef={rootRef} />
  </>;
}

export function CustomerPresentation({ user, onLogout }) {
  const rootRef = useRef(null);
  const hosts = usePortalHosts(rootRef, { cards: '#lst', tickets: '#tlist', requests: '#rbd', receipts: '#plist', receiptDetail: '#rdet', profile: '#pcards', newDomain: '#c6', transferDomain: '#c7' });
  const [summary, setSummary] = useState(null);
  const [ticketDetail, setTicketDetail] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [requestType, setRequestType] = useState('nuevo');
  const [domainName, setDomainName] = useState('');
  const [pending, setPending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({});
  const [profileValues, setProfileValues] = useState({});
  const [ticketFilter, setTicketFilter] = useState('Todos');
  const [ticketSearch, setTicketSearch] = useState('');
  const refresh = async () => { setLoading(true); try { const value = await api('/api/cliente/resumen'); setSummary(value); setProfile(value.perfil || {}); setProfileValues(value.perfil || {}); } finally { setLoading(false); } };
  useEffect(() => { refresh().catch((error) => flash(rootRef.current, error.message, true)); }, []);
  useEffect(() => { const greeting = rootRef.current?.querySelector('#v1 h1'); if (greeting && summary?.perfil) greeting.textContent = `¡Hola, ${summary.perfil.nombre}!`; }, [summary]);

  const routeCustomer = (route) => {
    const root = rootRef.current;
    if (!root) return;
    if (route === 'salir') { root.querySelector('#bye')?.classList.add('show'); return; }
    const map = { inicio: 'v1', tickets: 'v4', tarjetas: 'v3', dominios: 'v5', nuevo: 'v6', transfer: 'v7', historial: 'v8', recibo: 'v9', perfil: 'v10', detalle: 'v2' };
    const nav = route === 'nuevo' || route === 'transfer' ? 'dominios' : route === 'recibo' ? 'historial' : route;
    root.querySelector('.main')?.setAttribute('data-v', nav);
    for (let i = 1; i <= 10; i++) { const view = root.querySelector(`#v${i}`); if (view) view.style.display = 'none'; }
    const target = root.querySelector(`#${map[route] || 'v2'}`); if (target) target.style.display = 'block';
    root.querySelectorAll('.nv').forEach((button) => button.dataset.v === nav ? button.setAttribute('aria-current', 'page') : button.removeAttribute('aria-current'));
    if (route === 'nuevo') setRequestType('nuevo');
    if (route === 'transfer') setRequestType('transfer');
    if (route === 'perfil') loadProfile();
  };

  const loadProfile = async () => { try { const value = await api('/api/usuarios/perfil'); setProfile(value); setProfileValues(value); } catch (error) { flash(rootRef.current, error.message, true); } };

  const handleClick = async (event) => {
    const root = rootRef.current; const button = event.target.closest('button'); if (!button || !root) return;
    const route = button.dataset.v;
    if (route) { event.preventDefault(); routeCustomer(route); return; }
    if (button.id === 'avb') { root.querySelector('#mn')?.classList.toggle('show'); return; }
    if (button.id === 'tg') { root.querySelector('#sb')?.classList.toggle('open'); return; }
    if (button.id === 'ad') { root.querySelector('#sc')?.classList.add('show'); root.querySelector('#dr')?.classList.add('show'); return; }
    if (button.id === 'cx') { root.querySelector('#sc')?.classList.remove('show'); root.querySelector('#dr')?.classList.remove('show'); return; }
    if (button.id === 'nt' || button.hasAttribute('data-nt')) { root.querySelector('#sc2')?.classList.add('show'); root.querySelector('#cd')?.classList.add('show'); return; }
    if (button.id === 'ccx') { root.querySelector('#sc2')?.classList.remove('show'); root.querySelector('#cd')?.classList.remove('show'); return; }
    if (button.id === 'dreg' && availability?.disponible) { routeCustomer('nuevo'); setDomainName(availability.nombre); return; }
    if (button.matches('[data-v="transfer"]')) { routeCustomer('transfer'); return; }
    if (button.id === 'rtg') { const box = root.querySelector('#rbd'); if (box) { box.hidden = !box.hidden; button.setAttribute('aria-expanded', String(!box.hidden)); } return; }
    const filter = button.dataset.f;
    if (filter) { setTicketFilter(filter); root.querySelectorAll('.chip').forEach((chip) => chip.setAttribute('aria-pressed', String(chip === button))); return; }
    const ticketId = button.dataset.ticket;
    if (ticketId) { try { const detail = await api(`/api/cliente/tickets/${ticketId}`); setTicketDetail(detail); routeCustomer('detalle'); } catch (error) { flash(root, error.message, true); } return; }
    const receiptId = button.dataset.receipt;
    if (receiptId) { setReceipt(summary?.recibos?.find((item) => item.id === receiptId) || null); routeCustomer('recibo'); return; }
    if (button.dataset.cancelRequest !== undefined) { routeCustomer('dominios'); return; }
    if (button.id === 'pbtn') { setEditing(true); return; }
    if (button.id === 'pcx') { setEditing(false); setProfileValues(profile); return; }
    if (button.id === 'byeb') { onLogout(); return; }
    if (button.id === 'pbtn' || button.dataset.v === 'salir') { onLogout(); }
  };

  const handleChange = (event) => {
    const target = event.target;
    if (target.id === 'dq') {
      setDomainName(target.value);
      setAvailability(null);
      const continueButton = rootRef.current?.querySelector('#dreg');
      if (continueButton) continueButton.disabled = true;
      const message = rootRef.current?.querySelector('#e-dq');
      if (message) message.textContent = '';
    }
    if (target.id === 'qs') setTicketSearch(target.value);
    if (target.name && ['nombre', 'apellidos', 'identificacion', 'correo', 'telefono', 'pais', 'ciudad', 'direccionResidencia'].includes(target.name)) setProfileValues((current) => ({ ...current, [target.name]: target.value }));
    if (target.id === 'cn') {
      const digits = target.value.replace(/\D/g, '');
      const prefix2 = Number(digits.slice(0, 2));
      const prefix3 = Number(digits.slice(0, 3));
      const prefix4 = Number(digits.slice(0, 4));
      const brand = digits.startsWith('4') ? 'Visa'
        : (prefix2 >= 51 && prefix2 <= 55) || (prefix4 >= 2221 && prefix4 <= 2720) ? 'Mastercard'
          : (prefix3 >= 300 && prefix3 <= 305) || [36, 38, 39].includes(prefix2) ? 'Diners' : '';
      const brandNode = rootRef.current?.querySelector('#bh'); if (brandNode) brandNode.textContent = `Franquicia: ${brand || 'sin identificar'}`;
    }
  };

  const handleSubmit = async (event) => {
    const form = event.target; const root = rootRef.current;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.id === 'dfm') {
      event.preventDefault(); const nombre = root.querySelector('#dq')?.value.trim(); if (!nombre) return;
      setPending(true); try { const result = await api(`/api/cliente/dominios/disponibilidad?nombre=${encodeURIComponent(nombre)}`); setAvailability({ nombre, disponible: result.disponible }); if (root.querySelector('#dreg')) root.querySelector('#dreg').disabled = !result.disponible; const msg = root.querySelector('#e-dq'); if (msg) msg.textContent = result.disponible ? 'Dominio disponible. Puedes continuar con la solicitud.' : 'El dominio ya está registrado en ChibchaWEB.'; }
      catch (error) { flash(root, error.message, true); } finally { setPending(false); } return;
    }
    if (form.id === 'fm') {
      event.preventDefault(); setPending(true);
      const [mes, anio] = (root.querySelector('#ce')?.value || '').split('/');
      try { await api('/api/cliente/tarjetas', 'POST', { numero: root.querySelector('#cn').value, titular: root.querySelector('#ch').value, vencimiento: `${mes}/${anio}`, codigoSeguridad: root.querySelector('#cv').value }); await refresh(); root.querySelector('#sc')?.classList.remove('show'); root.querySelector('#dr')?.classList.remove('show'); flash(root, 'Tarjeta registrada después de validar sus datos.'); }
      catch (error) { flash(root, error.message, true); } finally { setPending(false); } return;
    }
    if (form.id === 'cf') {
      event.preventDefault(); setPending(true);
      try { await api('/api/cliente/tickets', 'POST', { asunto: root.querySelector('#ta').value.trim(), categoria: root.querySelector('#tcg').value, descripcion: root.querySelector('#tdd').value.trim() }); await refresh(); root.querySelector('#sc2')?.classList.remove('show'); root.querySelector('#cd')?.classList.remove('show'); routeCustomer('tickets'); flash(root, 'Ticket creado y agregado al historial.'); }
      catch (error) { flash(root, error.message, true); } finally { setPending(false); } return;
    }
    if (form.id === 'dfm') event.preventDefault();
    if (form.id === 'pform') {
      event.preventDefault(); setPending(true);
      try { const updated = await api('/api/usuarios/perfil', 'PUT', profileValues); setProfile(updated); setProfileValues(updated); setEditing(false); flash(root, 'Perfil actualizado.'); }
      catch (error) { flash(root, error.message, true); } finally { setPending(false); }
    }
  };

  const request = async (payload) => {
    setPending(true); try { await api('/api/cliente/solicitudes', 'POST', payload); await refresh(); setAvailability(null); routeCustomer('dominios'); flash(rootRef.current, 'Solicitud enviada para revisión.'); }
    catch (error) { flash(rootRef.current, error.message, true); } finally { setPending(false); }
  };

  const ticketRows = (summary?.tickets || []).filter((ticket) => (ticketFilter === 'Todos' || statusLabel(ticket.estado) === ticketFilter) && `${ticket.asunto} ${ticket.id}`.toLowerCase().includes(ticketSearch.toLowerCase()));
  const portal = (key, element) => hosts[key] ? createPortal(element, hosts[key]) : null;
  return <>
    <ReferenceTemplate className="role-shell" source={templates.client} rootRef={rootRef} onClick={handleClick} onSubmit={handleSubmit} onChange={handleChange} />
    {portal('cards', <div className="react-data-list">{loading ? <p className="ph">Cargando tarjetas…</p> : summary?.tarjetas?.length ? summary.tarjetas.map((card) => <article className="react-data-row" key={card.id}><strong>{card.franquicia} · {card.numeroEnmascarado}</strong><span>{card.titular} · vence {card.fechaVencimiento}</span></article>) : summary ? <p className="ph">Aún no tienes tarjetas registradas.</p> : <p className="ph">No fue posible consultar tus tarjetas.</p>}</div>)}
    {portal('tickets', <div className="tl"><div className="tr th"><span>Ticket</span><span>Asunto</span><span>Creado</span><span>Actualizado</span><span>Estado</span><span /></div>{loading ? <div className="ph">Cargando tickets…</div> : ticketRows.length ? ticketRows.map((ticket) => <div className="tr" key={ticket.id}><span className="tid">{ticket.id.slice(0, 8)}</span><span>{ticket.asunto}</span><span>{fmtDate(ticket.fechaCreacion)}</span><span>{fmtDate(ticket.fechaActualizacion)}</span><span>{statusLabel(ticket.estado)}</span><button className="lk" onClick={async () => { try { setTicketDetail(await api(`/api/cliente/tickets/${ticket.id}`)); routeCustomer('detalle'); } catch (e) { flash(rootRef.current, e.message, true); } }}>Consultar detalle</button></div>) : summary ? <div className="ph">No hay tickets para este filtro.</div> : <div className="ph">No fue posible consultar tus tickets.</div>}</div>)}
    {portal('requests', <>{loading ? <div className="ph">Cargando solicitudes…</div> : (summary?.solicitudes || []).length ? <table className="tbl"><thead><tr><th>Dominio</th><th>Tipo</th><th>Fecha</th><th>Estado</th></tr></thead><tbody>{summary.solicitudes.map((requestItem) => <tr key={requestItem.id}><td>{requestItem.dominio}</td><td>{requestItem.tipo === 'TRANSFERENCIA' ? 'Traslado' : 'Registro'}</td><td>{fmtDate(requestItem.fechaCreacion)}</td><td>{statusLabel(requestItem.estado)}</td></tr>)}</tbody></table> : summary ? <div className="ph">No tienes solicitudes de dominio registradas.</div> : <div className="ph">No fue posible consultar tus solicitudes.</div>}</>)}
    {portal('receipts', <>{loading ? <div className="ph">Cargando recibos…</div> : (summary?.recibos || []).length ? <table className="tbl"><thead><tr><th>Recibo</th><th>Dominio</th><th>Emitido</th><th>Valor</th><th>Estado</th><th /></tr></thead><tbody>{summary.recibos.map((item) => <tr key={item.id}><td>{item.id.slice(0, 8)}</td><td>{item.dominio || '—'}</td><td>{fmtDate(item.fechaEmision)}</td><td>{Number(item.valor).toLocaleString('es-CO')} COP</td><td>{statusLabel(item.estado)}</td><td><button className="lk" onClick={() => { setReceipt(item); routeCustomer('recibo'); }}>Consultar recibo</button></td></tr>)}</tbody></table> : summary ? <div className="ph">Aún no hay recibos disponibles.</div> : <div className="ph">No fue posible consultar tus recibos.</div>}</>)}
    {portal('receiptDetail', receipt ? <ReceiptTemplateView receipt={receipt} /> : <p className="ph">Selecciona un recibo desde el historial.</p>)}
    {portal('profile', <ProfileFields profile={profile} editing={editing} values={profileValues} onChange={handleChange} />)}
    {portal('newDomain', <StandaloneRequestView transfer={false} initialName={domainName} onSubmit={request} onCancel={() => routeCustomer('dominios')} busy={pending} />)}
    {portal('transferDomain', <StandaloneRequestView transfer initialName={domainName} onSubmit={request} onCancel={() => routeCustomer('dominios')} busy={pending} />)}
    {hosts.receiptDetail && ticketDetail && createPortal(<section className="rcp"><h2>{ticketDetail.asunto}</h2><p>{ticketDetail.descripcion}</p><p>{statusLabel(ticketDetail.estado)} · {ticketDetail.prioridad}</p>{ticketDetail.historial?.map((entry) => <p key={entry.id}><strong>{entry.autor}</strong>: {entry.contenido}</p>)}</section>, rootRef.current.querySelector('#v2'))}
  </>;
}
