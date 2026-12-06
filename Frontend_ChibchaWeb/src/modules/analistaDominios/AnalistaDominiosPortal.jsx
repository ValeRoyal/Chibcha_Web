import { useCallback, useEffect, useState } from 'react';
import {
  countryLabel,
  ESTADO_SOLICITUD_LABELS,
  formatNumericDate,
  getJson,
  patchJson,
  PERIODICIDAD_LABELS,
  PLAN_LABELS,
  PLATAFORMA_LABELS,
  putJson,
  shortCode,
} from '../../api/client.js';
import { RoleLayout } from '../../components/RoleLayout.jsx';
import { CheckSvg, CloseSvg, GlobeIcon, HomeIcon, ProfileIcon } from '../../components/BrandIcons.jsx';

const STATUS_CLASS = {
  EN_PROCESO: 'Enproceso',
  ACEPTADA: 'Aceptado',
  RECHAZADA: 'Rechazado',
};

export function AnalistaDominiosPortal({ user, onLogout }) {
  const [view, setView] = useState('inicio');
  const [activeNav, setActiveNav] = useState('inicio');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [modalState, setModalState] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2500);
  }, []);

  const refreshRequests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getJson('/api/analista/dominios/solicitudes');
      setRows(data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshRequests().catch((err) => showToast(err.message));
    getJson('/api/usuarios/perfil').then(setProfile).catch(() => {});
  }, [refreshRequests, showToast]);

  const navigate = (key) => {
    if (key === 'editar') {
      if (profile) {
        setForm({
          nombre: profile.nombre || '',
          apellidos: profile.apellidos || '',
          telefono: profile.telefono || '',
          pais: profile.pais ? String(profile.pais) : '170',
          ciudad: profile.ciudad || '',
          direccionResidencia: profile.direccionResidencia || '',
        });
      }
      setView('editar');
      setActiveNav('perfil');
      return;
    }
    setView(key);
    setActiveNav(key === 'detalle' ? 'solicitudes' : key);
  };

  const openDetail = async (id) => {
    try {
      const detail = await getJson(`/api/analista/dominios/solicitudes/${id}`);
      setSelected(detail);
      setView('detalle');
      setActiveNav('solicitudes');
    } catch (err) {
      showToast(err.message);
    }
  };

  const confirmDecision = async (decision) => {
    if (!selected || busy) return;
    setBusy(true);
    try {
      const updated = await patchJson(`/api/analista/dominios/solicitudes/${selected.id}/decision`, {
        estado: decision,
      });
      setSelected(updated);
      await refreshRequests();
      setModalState({ type: 'done', decision });
    } catch (err) {
      showToast(err.message);
      setModalState(null);
    } finally {
      setBusy(false);
    }
  };

  const isDirty = () => {
    if (!profile) return false;
    return (
      form.nombre !== (profile.nombre || '') ||
      form.apellidos !== (profile.apellidos || '') ||
      form.telefono !== (profile.telefono || '') ||
      String(form.pais) !== String(profile.pais || '') ||
      form.ciudad !== (profile.ciudad || '') ||
      form.direccionResidencia !== (profile.direccionResidencia || '')
    );
  };

  const saveProfile = async () => {
    if (!profile || busy) return;
    setBusy(true);
    try {
      const updated = await putJson('/api/usuarios/perfil', {
        nombre: form.nombre.trim() || profile.nombre,
        apellidos: form.apellidos.trim() || profile.apellidos,
        identificacion: profile.identificacion,
        correo: profile.correo,
        pais: Number(form.pais) || profile.pais,
        ciudad: form.ciudad.trim() || profile.ciudad,
        direccionResidencia: form.direccionResidencia.trim(),
        telefono: form.telefono.trim() || profile.telefono,
      });
      setProfile(updated);
      navigate('perfil');
      showToast('Datos básicos actualizados');
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const activeUser = profile || user;
  const usrCode = shortCode('USR', activeUser?.id);
  const navItems = [
    { key: 'inicio', label: 'Inicio', icon: <HomeIcon /> },
    { key: 'perfil', label: 'Perfil', icon: <ProfileIcon /> },
    { key: 'solicitudes', label: 'Solicitudes de dominio', icon: <GlobeIcon /> },
  ];

  let modalContent = null;
  if (modalState?.type === 'confirm' && selected) {
    const acc = modalState.decision === 'ACEPTADA';
    const solCode = shortCode('SOL', selected.id);
    modalContent = (
      <>
        <h3>{acc ? 'Aceptar solicitud' : 'Rechazar solicitud'}</h3>
        <div className="sumy">
          <b>{solCode}</b> · {selected.dominio}
          <br />
          {selected.tipo === 'TRANSFERENCIA' ? 'Traslado' : 'Registro'} · {selected.nombreCliente}
        </div>
        <p className="lead">
          {acc ? (
            <>
              Al aceptar la solicitud, su estado cambiará a <b>Aceptado</b>.
            </>
          ) : (
            <>
              Al rechazar la solicitud, su estado cambiará a <b>Rechazado</b>. No se iniciará ningún proceso de cobro.
            </>
          )}
        </p>
        <div className="ft">
          <button className="btn sec" type="button" onClick={() => setModalState(null)}>
            Cancelar
          </button>
          <button
            className={`btn${acc ? ' gr' : ''}`}
            type="button"
            disabled={busy}
            onClick={() => confirmDecision(modalState.decision)}
          >
            {busy ? 'Procesando…' : 'Confirmar'}
          </button>
        </div>
      </>
    );
  } else if (modalState?.type === 'done' && selected) {
    const acc = modalState.decision === 'ACEPTADA';
    const solCode = shortCode('SOL', selected.id);
    modalContent = (
      <>
        <div className={`ok ${acc ? 'g' : 'r'}`}>{acc ? <CheckSvg /> : <CloseSvg />}</div>
        <h3>{acc ? 'Solicitud aceptada' : 'Solicitud rechazada'}</h3>
        <div className="sumy">
          <b>{solCode}</b> · {selected.dominio}
          <br />
          {selected.tipo === 'TRANSFERENCIA' ? 'Traslado' : 'Registro'} · {selected.nombreCliente}
        </div>
        <ul className="steps">
          <li>
            <CheckSvg />
            Estado actualizado a <b>{acc ? 'Aceptado' : 'Rechazado'}</b>
          </li>
        </ul>
        <div className="ft">
          <button className="btn sec" type="button" onClick={() => setModalState(null)}>
            Ver detalle
          </button>
          <button
            className="btn"
            type="button"
            onClick={() => {
              setModalState(null);
              navigate('solicitudes');
            }}
          >
            Volver a Solicitudes de dominio
          </button>
        </div>
      </>
    );
  } else if (modalState?.type === 'discard') {
    modalContent = (
      <>
        <h3>¿Descartar los cambios?</h3>
        <p className="lead">Los datos que modificó no se guardarán.</p>
        <div className="ft">
          <button className="btn sec" type="button" onClick={() => setModalState(null)}>
            Seguir editando
          </button>
          <button
            className="btn"
            type="button"
            onClick={() => {
              setModalState(null);
              navigate('perfil');
            }}
          >
            Descartar
          </button>
        </div>
      </>
    );
  }

  return (
    <RoleLayout
      user={activeUser}
      roleTitle="Analista de Dominios"
      userCode={usrCode}
      navItems={navItems}
      activeNav={activeNav}
      onNavigate={navigate}
      onLogout={onLogout}
      mainBg={view === 'perfil' || view === 'solicitudes' ? 'bg-b' : 'bg-a'}
      toast={toast}
      modal={modalContent}
      onCloseModal={() => setModalState(null)}
    >
      {view === 'inicio' && (
        <section className="view">
          <h1>Inicio</h1>
          <p className="sub">Panel principal del Analista de Dominios.</p>
          <div className="hero">
            <span className="chip">Analista de Dominios</span>
            <h2>Bienvenida/o, {activeUser?.nombre}</h2>
            <p>
              Desde aquí atiende las solicitudes de dominio que llegan a ChibchaWeb. Sus responsabilidades son:
            </p>
            <ul>
              <li>Consultar las solicitudes de dominio recibidas y su detalle.</li>
              <li>Aceptar o rechazar cada solicitud tras revisarla.</li>
              <li>Consultar y actualizar sus datos básicos.</li>
            </ul>
          </div>
          <div className="two">
            <button className="go" type="button" onClick={() => navigate('perfil')}>
              <ProfileIcon />
              <b>Perfil</b>
              <span>Consulte y actualice sus datos básicos.</span>
            </button>
            <button className="go" type="button" onClick={() => navigate('solicitudes')}>
              <GlobeIcon />
              <b>Solicitudes de dominio</b>
              <span>Revise y evalúe las solicitudes recibidas.</span>
            </button>
          </div>
        </section>
      )}

      {view === 'perfil' && (
        <section className="view">
          <div className="head">
            <div>
              <h1>Perfil</h1>
              <p className="sub" style={{ margin: 0 }}>
                Sus datos registrados en el sistema.
              </p>
            </div>
            <button className="btn" type="button" onClick={() => navigate('editar')}>
              Modificar datos básicos
            </button>
          </div>
          <article className="card">
            <div className="pg">
              <div className="fld">
                <label>Nombre</label>
                <div className="val">{profile?.nombre || '—'}</div>
              </div>
              <div className="fld">
                <label>Apellidos</label>
                <div className="val">{profile?.apellidos || '—'}</div>
              </div>
              <div className="fld">
                <label>Correo electrónico</label>
                <div className="val">{profile?.correo || '—'}</div>
              </div>
              <div className="fld">
                <label>Teléfono</label>
                <div className="val">{profile?.telefono || '—'}</div>
              </div>
              <div className="fld">
                <label>País</label>
                <div className="val">{countryLabel(profile?.pais)}</div>
              </div>
              <div className="fld">
                <label>Ciudad</label>
                <div className="val">{profile?.ciudad || '—'}</div>
              </div>
              <div className="fld" style={{ gridColumn: '1 / -1' }}>
                <label>Dirección de residencia</label>
                <div className="val">{profile?.direccionResidencia || '—'}</div>
              </div>
              <div className="fld">
                <label>Identificación del usuario</label>
                <div className="val">{profile?.identificacion || '—'}</div>
              </div>
              <div className="fld">
                <label>Rol</label>
                <div className="val">Analista de Dominios</div>
              </div>
              <div className="fld">
                <label>Fecha de registro</label>
                <div className="val">{formatNumericDate(profile?.fechaRegistro)}</div>
              </div>
              <div className="fld">
                <label>Estado del usuario</label>
                <div className="val">{profile?.estado === 'INACTIVO' ? 'Inactivo' : 'Activo'}</div>
              </div>
            </div>
          </article>
        </section>
      )}

      {view === 'editar' && (
        <section className="view">
          <button className="back" type="button" onClick={() => navigate('perfil')}>
            ← Volver a Perfil
          </button>
          <h1>Modificar datos básicos</h1>
          <p className="sub">
            Actualice sus datos. Los campos bloqueados no pueden modificarse desde este formulario.
          </p>
          <article className="card">
            <div className="pg">
              <div className="fld">
                <label>Nombre</label>
                <input
                  value={form.nombre || ''}
                  onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Apellidos</label>
                <input
                  value={form.apellidos || ''}
                  onChange={(e) => setForm((p) => ({ ...p, apellidos: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Teléfono</label>
                <input
                  value={form.telefono || ''}
                  onChange={(e) => setForm((p) => ({ ...p, telefono: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>País (código numérico)</label>
                <input
                  type="number"
                  min="1"
                  value={form.pais || ''}
                  onChange={(e) => setForm((p) => ({ ...p, pais: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Ciudad</label>
                <input
                  value={form.ciudad || ''}
                  onChange={(e) => setForm((p) => ({ ...p, ciudad: e.target.value }))}
                />
              </div>
              <div className="fld" style={{ gridColumn: '1 / -1' }}>
                <label>Dirección de residencia</label>
                <input
                  value={form.direccionResidencia || ''}
                  onChange={(e) => setForm((p) => ({ ...p, direccionResidencia: e.target.value }))}
                />
              </div>
              <div className="sec2">No editables</div>
              <div className="fld">
                <label>Correo electrónico</label>
                <input disabled value={profile?.correo || ''} />
              </div>
              <div className="fld">
                <label>Identificación del usuario</label>
                <input disabled value={profile?.identificacion || ''} />
              </div>
              <div className="fld">
                <label>Rol</label>
                <input disabled value="Analista de Dominios" />
              </div>
              <div className="fld">
                <label>Fecha de registro</label>
                <input disabled value={formatNumericDate(profile?.fechaRegistro)} />
              </div>
              <div className="fld">
                <label>Estado del usuario</label>
                <input disabled value={profile?.estado === 'INACTIVO' ? 'Inactivo' : 'Activo'} />
              </div>
            </div>
            <div className="acts">
              <button
                className="btn sec"
                type="button"
                onClick={() => (isDirty() ? setModalState({ type: 'discard' }) : navigate('perfil'))}
              >
                Cancelar
              </button>
              <button className="btn" type="button" disabled={busy} onClick={saveProfile}>
                {busy ? 'Guardando…' : 'Guardar cambios'}
              </button>
            </div>
          </article>
        </section>
      )}

      {view === 'solicitudes' && (
        <section className="view">
          <h1>Solicitudes de dominio</h1>
          <p className="sub">Solicitudes de dominio registradas en el sistema.</p>
          <div className="q">
            {loading ? (
              <div className="card empty">Cargando solicitudes…</div>
            ) : rows.length ? (
              rows.map((s) => {
                const stCls = STATUS_CLASS[s.estado] || 'Enproceso';
                const tipoLabel = s.tipo === 'TRANSFERENCIA' ? 'Traslado' : 'Registro';
                const estadoLabel = ESTADO_SOLICITUD_LABELS[s.estado] || s.estado;
                return (
                  <article className={`tk p-${stCls}`} key={s.id}>
                    <div>
                      <span className="tid">{shortCode('SOL', s.id)}</span>
                      <div className="tt">{s.dominio}</div>
                      <div className="meta">
                        <span>Cliente: {s.nombreCliente}</span>
                        <span>Creada: {formatNumericDate(s.fechaCreacion)}</span>
                      </div>
                    </div>
                    <div className="rt">
                      <div className="bd">
                        <span className={`b ty-${tipoLabel}`}>{tipoLabel}</span>
                        <span className={`b es-${stCls}`}>{estadoLabel}</span>
                      </div>
                      <button className="btn sm" type="button" onClick={() => openDetail(s.id)}>
                        Consultar detalle de solicitud
                      </button>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="card empty">No hay solicitudes de dominio registradas.</div>
            )}
          </div>
        </section>
      )}

      {view === 'detalle' && selected && (
        <section className="view">
          <button className="back" type="button" onClick={() => navigate('solicitudes')}>
            ← Volver a Solicitudes de dominio
          </button>
          <div className="dh">
            <div>
              <span className="tid">{shortCode('SOL', selected.id)}</span>
              <h1>{selected.dominio}</h1>
            </div>
            <div className="bd">
              <span className={`b ty-${selected.tipo === 'TRANSFERENCIA' ? 'Traslado' : 'Registro'}`}>
                {selected.tipo === 'TRANSFERENCIA' ? 'Traslado' : 'Registro'}
              </span>
              <span className={`b es-${STATUS_CLASS[selected.estado] || 'Enproceso'}`}>
                {ESTADO_SOLICITUD_LABELS[selected.estado] || selected.estado}
              </span>
            </div>
          </div>

          <div className="secs">
            <article className="card">
              <h2>Información de la solicitud</h2>
              <div className="info">
                <div>
                  <label>Identificador</label>
                  {shortCode('SOL', selected.id)}
                </div>
                <div>
                  <label>Tipo de solicitud</label>
                  {selected.tipo === 'TRANSFERENCIA' ? 'Traslado' : 'Registro'}
                </div>
                <div>
                  <label>Fecha de creación</label>
                  {formatNumericDate(selected.fechaCreacion)}
                </div>
                <div>
                  <label>Estado actual</label>
                  {ESTADO_SOLICITUD_LABELS[selected.estado] || selected.estado}
                </div>
              </div>
            </article>

            <article className="card">
              <h2>Información del dominio</h2>
              <div className="info">
                <div className="full">
                  <label>Nombre del dominio</label>
                  {selected.dominio}
                </div>
                <div>
                  <label>Extensión</label>
                  {selected.dominio.includes('.')
                    ? `.${selected.dominio.split('.').slice(1).join('.')}`
                    : '—'}
                </div>
              </div>
            </article>

            <article className="card">
              <h2>Información del cliente</h2>
              <div className="info">
                <div className="full">
                  <label>Nombre completo</label>
                  {selected.nombreCliente}
                </div>
                <div className="full">
                  <label>Correo electrónico</label>
                  {selected.correoCliente}
                </div>
              </div>
            </article>

            <article className="card">
              <h2>Información comercial y técnica</h2>
              <div className="info">
                <div>
                  <label>Paquete de hosting</label>
                  {PLAN_LABELS[selected.plan] || selected.plan}
                </div>
                <div>
                  <label>Plataforma</label>
                  {PLATAFORMA_LABELS[selected.plataforma] || selected.plataforma}
                </div>
                <div>
                  <label>Periodicidad de pago</label>
                  {PERIODICIDAD_LABELS[selected.periodicidad] || selected.periodicidad}
                </div>
              </div>
            </article>
          </div>

          <div className="actbar">
            {selected.estado === 'EN_PROCESO' ? (
              <>
                <button
                  className="btn sec"
                  type="button"
                  onClick={() => setModalState({ type: 'confirm', decision: 'RECHAZADA' })}
                >
                  Rechazar solicitud
                </button>
                <button
                  className="btn gr"
                  type="button"
                  onClick={() => setModalState({ type: 'confirm', decision: 'ACEPTADA' })}
                >
                  Aceptar solicitud
                </button>
              </>
            ) : (
              <span className="nt">
                Esta solicitud ya tiene un estado definitivo (
                {ESTADO_SOLICITUD_LABELS[selected.estado] || selected.estado}); no admite nuevas decisiones.
              </span>
            )}
          </div>
        </section>
      )}
    </RoleLayout>
  );
}
