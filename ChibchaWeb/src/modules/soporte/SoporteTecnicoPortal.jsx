import { useCallback, useEffect, useState } from 'react';
import {
  countryLabel,
  ESTADO_TICKET_LABELS,
  formatDateTime,
  formatNumericDate,
  getJson,
  initialsOf,
  NIVEL_LABELS,
  patchJson,
  postJson,
  PRIORIDAD_LABELS,
  putJson,
  shortCode,
  TIPO_ENTRADA_LABELS,
} from '../../api/client.js';
import { RoleLayout } from '../../components/RoleLayout.jsx';
import { HomeIcon, ProfileIcon, TicketIcon } from '../../components/BrandIcons.jsx';

const TICKET_STATUS_CLASS = {
  ABIERTO: 'Abierto',
  EN_PROCESO: 'Enproceso-sop',
  RESPONDIDO: 'Resuelto',
  CERRADO: 'Cerrado',
};

const PRIORITY_ORDER = { ALTA: 0, MEDIA: 1, BAJA: 2 };
const STATUS_ORDER = { ABIERTO: 0, EN_PROCESO: 1, RESPONDIDO: 2, CERRADO: 3 };

export function SoporteTecnicoPortal({ user, onLogout }) {
  const [view, setView] = useState('inicio');
  const [activeNav, setActiveNav] = useState('inicio');
  const [filter, setFilter] = useState('Todos');
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [profile, setProfile] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [modalState, setModalState] = useState(null);
  const [toast, setToast] = useState('');

  // Modal form states
  const [prioValue, setPrioValue] = useState('MEDIA');
  const [commentText, setCommentText] = useState('');
  const [nextLevel, setNextLevel] = useState('ADMINISTRADOR_DE_USUARIOS');
  const [nextStatus, setNextStatus] = useState('EN_PROCESO');
  const [diagText, setDiagText] = useState('');
  const [confirmFix, setConfirmFix] = useState(false);

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  }, []);

  const refreshTickets = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getJson('/api/soporte/tickets');
      setTickets(data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshTickets().catch((err) => showToast(err.message));
    getJson('/api/usuarios/perfil').then(setProfile).catch(() => {});
  }, [refreshTickets, showToast]);

  const navigate = (key) => {
    setView(key);
    setActiveNav(key === 'detalle' ? 'tickets' : key);
    if (key !== 'perfil') setEditingProfile(false);
  };

  const openTicket = async (id) => {
    try {
      const detail = await getJson(`/api/soporte/tickets/${id}`);
      setSelected(detail);
      setView('detalle');
      setActiveNav('tickets');
    } catch (err) {
      showToast(err.message);
    }
  };

  const openActionModal = (type) => {
    if (!selected) return;
    if (type === 'prio') setPrioValue(selected.prioridad);
    if (type === 'com') setCommentText('');
    if (type === 'esc') {
      setNextLevel(
        selected.nivel === 'SOPORTE_TECNICO' ? 'ADMINISTRADOR_DE_USUARIOS' : 'EXTERNO',
      );
    }
    if (type === 'est') {
      setNextStatus(selected.estado);
      setDiagText('');
      setConfirmFix(false);
    }
    setModalState({ type });
  };

  const applyPriority = async () => {
    if (!selected || busy) return;
    setBusy(true);
    try {
      const updated = await patchJson(`/api/soporte/tickets/${selected.id}/prioridad`, {
        prioridad: prioValue,
      });
      setSelected(updated);
      await refreshTickets();
      setModalState(null);
      showToast('Prioridad actualizada');
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const applyComment = async () => {
    if (!selected || busy || !commentText.trim()) return;
    setBusy(true);
    try {
      const updated = await postJson(`/api/soporte/tickets/${selected.id}/comentarios`, {
        contenido: commentText.trim(),
      });
      setSelected(updated);
      await refreshTickets();
      setModalState(null);
      showToast('Comentario registrado');
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const applyEscalate = async () => {
    if (!selected || busy) return;
    setBusy(true);
    try {
      await patchJson(`/api/soporte/tickets/${selected.id}/nivel`, {
        nivel: nextLevel,
      });
      await refreshTickets();
      setModalState(null);
      setSelected(null);
      navigate('tickets');
      showToast(`${shortCode('T', selected.id)} escalado a ${NIVEL_LABELS[nextLevel] || nextLevel}`);
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const applyStatus = async () => {
    if (!selected || busy) return;
    setBusy(true);
    try {
      if (diagText.trim()) {
        await postJson(`/api/soporte/tickets/${selected.id}/comentarios`, {
          contenido: diagText.trim(),
        });
      }
      const updated = await patchJson(`/api/soporte/tickets/${selected.id}/estado`, {
        estado: nextStatus,
      });
      setSelected(updated);
      await refreshTickets();
      setModalState(null);
      showToast('Estado actualizado');
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const startProfileEdit = () => {
    if (!profile) return;
    setProfileForm({
      nombre: profile.nombre || '',
      apellidos: profile.apellidos || '',
      telefono: profile.telefono || '',
      pais: profile.pais ? String(profile.pais) : '170',
      ciudad: profile.ciudad || '',
      direccionResidencia: profile.direccionResidencia || '',
    });
    setEditingProfile(true);
  };

  const saveProfile = async () => {
    if (!profile || busy) return;
    setBusy(true);
    try {
      const updated = await putJson('/api/usuarios/perfil', {
        nombre: profileForm.nombre.trim() || profile.nombre,
        apellidos: profileForm.apellidos.trim() || profile.apellidos,
        identificacion: profile.identificacion,
        correo: profile.correo,
        pais: Number(profileForm.pais) || profile.pais,
        ciudad: profileForm.ciudad.trim() || profile.ciudad,
        direccionResidencia: profileForm.direccionResidencia.trim(),
        telefono: profileForm.telefono.trim() || profile.telefono,
      });
      setProfile(updated);
      setEditingProfile(false);
      showToast('Datos básicos actualizados');
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const activeUser = profile || user;
  const empCode = shortCode('EMP', activeUser?.id);
  const initials = initialsOf(activeUser?.nombre, activeUser?.apellidos);
  const navItems = [
    { key: 'inicio', label: 'Inicio', icon: <HomeIcon /> },
    { key: 'perfil', label: 'Perfil', icon: <ProfileIcon /> },
    { key: 'tickets', label: 'Tickets', icon: <TicketIcon /> },
  ];

  const visibleTickets = [...tickets]
    .filter((t) => {
      if (filter === 'Pendientes') return t.estado === 'ABIERTO';
      if (filter === 'En proceso') return t.estado === 'EN_PROCESO';
      if (filter === 'Resueltos') return t.estado === 'RESPONDIDO' || t.estado === 'CERRADO';
      return true;
    })
    .sort(
      (a, b) =>
        (STATUS_ORDER[a.estado] ?? 9) - (STATUS_ORDER[b.estado] ?? 9) ||
        (PRIORITY_ORDER[a.prioridad] ?? 9) - (PRIORITY_ORDER[b.prioridad] ?? 9),
    );

  const renderBadges = (t) => {
    const prioLabel = PRIORIDAD_LABELS[t.prioridad] || t.prioridad;
    const estLabel = ESTADO_TICKET_LABELS[t.estado] || t.estado;
    const estCls = TICKET_STATUS_CLASS[t.estado] || 'Abierto';
    return (
      <>
        <span className={`b pr-${prioLabel}`}>Prioridad {prioLabel}</span>
        <span className={`b es-${estCls}`}>{estLabel}</span>
        <span className="b niv">{NIVEL_LABELS[t.nivel] || t.nivel}</span>
      </>
    );
  };

  let modalContent = null;
  if (modalState?.type === 'prio' && selected) {
    modalContent = (
      <>
        <h3>Asignar prioridad</h3>
        <p className="lead">
          {shortCode('T', selected.id)} · {selected.asunto}
        </p>
        <div className="cur">
          Prioridad actual: <b>{PRIORIDAD_LABELS[selected.prioridad] || selected.prioridad}</b>
        </div>
        <div className="seg">
          {['ALTA', 'MEDIA', 'BAJA'].map((p) => (
            <label key={p}>
              <input
                type="radio"
                name="pr"
                value={p}
                checked={prioValue === p}
                onChange={() => setPrioValue(p)}
              />
              <span>{PRIORIDAD_LABELS[p]}</span>
            </label>
          ))}
        </div>
        <div className="ft">
          <button className="btn sec" type="button" onClick={() => setModalState(null)}>
            Cancelar
          </button>
          <button
            className="btn"
            type="button"
            disabled={busy || prioValue === selected.prioridad}
            onClick={applyPriority}
          >
            {busy ? 'Guardando…' : 'Confirmar asignación'}
          </button>
        </div>
      </>
    );
  } else if (modalState?.type === 'com' && selected) {
    modalContent = (
      <>
        <h3>Registrar Comentario</h3>
        <p className="lead">
          Se asociará a {shortCode('T', selected.id)} y a {activeUser?.nombre} {activeUser?.apellidos} ·
          Soporte Técnico.
        </p>
        <span className="lbl2" style={{ marginTop: 0 }}>
          Historial previo
        </span>
        <div className="ref">
          {selected.historial?.length ? (
            selected.historial.map((h) => (
              <div key={h.id}>
                <b>{h.autor}</b> · {formatDateTime(h.fecha)}
                <br />
                {h.contenido}
              </div>
            ))
          ) : (
            <div>Sin entradas previas.</div>
          )}
        </div>
        <span className="lbl2">Comentario o diagnóstico técnico</span>
        <textarea
          placeholder="Escriba el comentario o diagnóstico"
          maxLength={1000}
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
        />
        <div className="ft">
          <button className="btn sec" type="button" onClick={() => setModalState(null)}>
            Cancelar
          </button>
          <button
            className="btn"
            type="button"
            disabled={busy || !commentText.trim()}
            onClick={applyComment}
          >
            {busy ? 'Registrando…' : 'Registrar'}
          </button>
        </div>
      </>
    );
  } else if (modalState?.type === 'esc' && selected) {
    const isLast = selected.nivel === 'EXTERNO';
    modalContent = isLast ? (
      <>
        <h3>Escalar ticket</h3>
        <p className="lead">
          {shortCode('T', selected.id)} · {selected.asunto}
        </p>
        <div className="warn">
          El ticket ya está en el último nivel configurado (Externo). No es posible escalarlo más.
        </div>
        <div className="ft">
          <button className="btn sec" type="button" onClick={() => setModalState(null)}>
            Cerrar
          </button>
        </div>
      </>
    ) : (
      <>
        <h3>Escalar ticket</h3>
        <p className="lead">
          {shortCode('T', selected.id)} · {selected.asunto}
        </p>
        <div className="lv">
          <span className="b niv">{NIVEL_LABELS[selected.nivel] || selected.nivel}</span>
          <span className="arr">→</span>
          <span className="b pr-Alta">{NIVEL_LABELS[nextLevel]}</span>
        </div>
        <label className="lbl2" style={{ marginTop: 0 }}>
          Nivel destino
        </label>
        <select
          value={nextLevel}
          onChange={(e) => setNextLevel(e.target.value)}
          style={{ marginBottom: 14 }}
        >
          <option value="ADMINISTRADOR_DE_USUARIOS">Administrador de Usuarios</option>
          <option value="EXTERNO">Externo</option>
        </select>
        <p className="lead">
          El ticket se enviará al siguiente nivel de servicio. El historial de diagnósticos se conserva y
          podrá consultarse por completo.
        </p>
        <span className="lbl2" style={{ marginTop: 0 }}>
          Historial que recibirá el siguiente nivel
        </span>
        <div className="ref">
          {selected.historial?.map((h) => (
            <div key={h.id}>
              <b>{h.autor}</b> · {formatDateTime(h.fecha)}
              <br />
              {h.contenido}
            </div>
          ))}
        </div>
        <div className="ft">
          <button className="btn sec" type="button" onClick={() => setModalState(null)}>
            Cancelar
          </button>
          <button className="btn" type="button" disabled={busy} onClick={applyEscalate}>
            {busy ? 'Escalando…' : 'Confirmar escalamiento'}
          </button>
        </div>
      </>
    );
  } else if (modalState?.type === 'est' && selected) {
    const requiresDiag = nextStatus === 'RESPONDIDO' || nextStatus === 'CERRADO';
    const disabled =
      busy ||
      nextStatus === selected.estado ||
      (requiresDiag && (!diagText.trim() || !confirmFix));
    modalContent = (
      <>
        <h3>Cambiar Estado</h3>
        <p className="lead">
          {shortCode('T', selected.id)} · {selected.asunto}
        </p>
        <div className="cur">
          Estado actual: <b>{ESTADO_TICKET_LABELS[selected.estado] || selected.estado}</b>
        </div>
        <label className="lbl2" style={{ marginTop: 0 }}>
          Nuevo estado
        </label>
        <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
          {['ABIERTO', 'EN_PROCESO', 'RESPONDIDO', 'CERRADO'].map((st) => (
            <option key={st} value={st}>
              {ESTADO_TICKET_LABELS[st]}
            </option>
          ))}
        </select>
        {requiresDiag && (
          <div>
            <div className="warn" style={{ marginTop: 14 }}>
              Para responder o cerrar el ticket debe registrar el diagnóstico operativo y confirmar
              técnicamente la resolución.
            </div>
            <label className="lbl2" style={{ marginTop: 0 }}>
              Diagnóstico operativo
            </label>
            <textarea
              style={{ minHeight: 100 }}
              value={diagText}
              onChange={(e) => setDiagText(e.target.value)}
            />
            <label className="chk">
              <input
                type="checkbox"
                checked={confirmFix}
                onChange={(e) => setConfirmFix(e.target.checked)}
              />
              <span>Confirmo técnicamente que la anomalía fue resuelta.</span>
            </label>
          </div>
        )}
        <div className="ft">
          <button className="btn sec" type="button" onClick={() => setModalState(null)}>
            Cancelar
          </button>
          <button className="btn" type="button" disabled={disabled} onClick={applyStatus}>
            {busy ? 'Actualizando…' : 'Confirmar cambio'}
          </button>
        </div>
      </>
    );
  } else if (modalState?.type === 'discardProfile') {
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
              setEditingProfile(false);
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
      roleTitle="Soporte técnico"
      userCode={empCode}
      navItems={navItems}
      activeNav={activeNav}
      onNavigate={navigate}
      onLogout={onLogout}
      mainBg={view === 'perfil' || view === 'tickets' ? 'bg-b' : 'bg-a'}
      sidebarWidth="narrow"
      toast={toast}
      modal={modalContent}
      onCloseModal={() => setModalState(null)}
    >
      {view === 'inicio' && (
        <section className="view">
          <h1>Inicio</h1>
          <p className="sub">Bienvenida/o al módulo de Soporte Técnico.</p>
          <div className="hero hero-flex">
            <div className="hav">{initials}</div>
            <div>
              <h2>
                {activeUser?.nombre} {activeUser?.apellidos}
              </h2>
              <p>Empleada/o de soporte técnico · {empCode}</p>
              <span className="chip">Soporte Técnico</span>
            </div>
          </div>
          <div className="two">
            <button className="go" type="button" onClick={() => navigate('perfil')}>
              <ProfileIcon />
              <b>Perfil</b>
              <span>Consulte sus datos personales y laborales.</span>
            </button>
            <button className="go" type="button" onClick={() => navigate('tickets')}>
              <TicketIcon />
              <b>Tickets</b>
              <span>Atienda los tickets asignados a su nivel de servicio.</span>
            </button>
          </div>
        </section>
      )}

      {view === 'tickets' && (
        <section className="view">
          <h1>Tickets</h1>
          <p className="sub">Cola de tickets asignados a su nivel de servicio: Soporte Técnico.</p>
          <div className="tabs">
            {['Todos', 'Pendientes', 'En proceso', 'Resueltos'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`tab${filter === tab ? ' on' : ''}`}
                onClick={() => setFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="q">
            {loading ? (
              <div className="card empty">Cargando tickets…</div>
            ) : visibleTickets.length ? (
              visibleTickets.map((t) => (
                <article className={`tk p-${TICKET_STATUS_CLASS[t.estado] || 'Abierto'}`} key={t.id}>
                  <div>
                    <span className="tid">{shortCode('T', t.id)}</span>
                    <div className="tt">{t.asunto}</div>
                    <div className="td">{t.descripcion}</div>
                    <div className="meta">
                      <span>Cliente: {t.correoCliente}</span>
                      <span>Creado: {formatDateTime(t.fechaCreacion)}</span>
                      <span>Última actualización: {formatDateTime(t.fechaActualizacion)}</span>
                    </div>
                  </div>
                  <div className="rt">
                    <div className="bd">{renderBadges(t)}</div>
                    <button className="btn sm" type="button" onClick={() => openTicket(t.id)}>
                      Consultar detalle del ticket
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="card empty">No hay tickets en esta vista.</div>
            )}
          </div>
        </section>
      )}

      {view === 'detalle' && selected && (
        <section className="view">
          <button className="back" type="button" onClick={() => navigate('tickets')}>
            ← Volver a Tickets
          </button>
          <div className="dg">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <article className="card">
                <div className="dh">
                  <div>
                    <span className="tid">{shortCode('T', selected.id)}</span>
                    <h1>{selected.asunto}</h1>
                  </div>
                  <div className="bd">{renderBadges(selected)}</div>
                </div>
                <div className="info">
                  <div className="full">
                    <label>Descripción del incidente</label>
                    <div className="desc">{selected.descripcion}</div>
                  </div>
                  <div>
                    <label>Cliente</label>
                    {selected.correoCliente}
                  </div>
                  <div>
                    <label>Categoría</label>
                    {selected.categoria || 'Soporte general'}
                  </div>
                  <div>
                    <label>Fecha de creación</label>
                    {formatDateTime(selected.fechaCreacion)}
                  </div>
                  <div>
                    <label>Última actualización</label>
                    {formatDateTime(selected.fechaActualizacion)}
                  </div>
                  <div>
                    <label>Estado actual</label>
                    {ESTADO_TICKET_LABELS[selected.estado] || selected.estado}
                  </div>
                  <div>
                    <label>Prioridad actual</label>
                    {PRIORIDAD_LABELS[selected.prioridad] || selected.prioridad}
                  </div>
                  <div className="full">
                    <label>Nivel de soporte asignado</label>
                    {NIVEL_LABELS[selected.nivel] || selected.nivel}
                  </div>
                </div>
              </article>

              <article className="card">
                <h2>Historial del ticket</h2>
                <ul className="tl">
                  {selected.historial?.map((h) => (
                    <li key={h.id}>
                      <div className="h">
                        <b>{h.autor}</b>
                        <span>{formatDateTime(h.fecha)}</span>
                        {h.tipo && (
                          <span className="tipo">{TIPO_ENTRADA_LABELS[h.tipo] || h.tipo}</span>
                        )}
                      </div>
                      <p>{h.contenido}</p>
                    </li>
                  ))}
                </ul>
              </article>
            </div>

            <aside className="card acc">
              <h2>Acciones</h2>
              <button className="btn" type="button" onClick={() => openActionModal('prio')}>
                Asignar prioridad
              </button>
              <button className="btn" type="button" onClick={() => openActionModal('com')}>
                Registrar Comentario
              </button>
              <button className="btn" type="button" onClick={() => openActionModal('esc')}>
                Escalar ticket
              </button>
              <button className="btn" type="button" onClick={() => openActionModal('est')}>
                Cambiar Estado
              </button>
            </aside>
          </div>
        </section>
      )}

      {view === 'perfil' && (
        <section className="view">
          <div className="head">
            <div>
              <h1>Perfil</h1>
              <p className="sub" style={{ margin: 0 }}>
                Sus datos personales y laborales.
              </p>
            </div>
            {!editingProfile && (
              <button className="btn" type="button" onClick={startProfileEdit}>
                Modificar datos básicos
              </button>
            )}
          </div>

          <article className="card">
            <div className="pg">
              <div className="sec2">Datos personales</div>
              <div className="fld">
                <label>Nombres</label>
                {editingProfile ? (
                  <input
                    value={profileForm.nombre}
                    onChange={(e) => setProfileForm((p) => ({ ...p, nombre: e.target.value }))}
                  />
                ) : (
                  <div className="val">{profile?.nombre || '—'}</div>
                )}
              </div>
              <div className="fld">
                <label>Apellidos</label>
                {editingProfile ? (
                  <input
                    value={profileForm.apellidos}
                    onChange={(e) => setProfileForm((p) => ({ ...p, apellidos: e.target.value }))}
                  />
                ) : (
                  <div className="val">{profile?.apellidos || '—'}</div>
                )}
              </div>
              <div className="fld ro">
                <label>Número de documento</label>
                <div className="val">{profile?.identificacion || '—'}</div>
              </div>
              <div className="fld">
                <label>Teléfono</label>
                {editingProfile ? (
                  <input
                    value={profileForm.telefono}
                    onChange={(e) => setProfileForm((p) => ({ ...p, telefono: e.target.value }))}
                  />
                ) : (
                  <div className="val">{profile?.telefono || '—'}</div>
                )}
              </div>
              <div className="fld">
                <label>{editingProfile ? 'País (código numérico)' : 'País'}</label>
                {editingProfile ? (
                  <input
                    type="number"
                    min="1"
                    value={profileForm.pais}
                    onChange={(e) => setProfileForm((p) => ({ ...p, pais: e.target.value }))}
                  />
                ) : (
                  <div className="val">{countryLabel(profile?.pais)}</div>
                )}
              </div>
              <div className="fld">
                <label>Ciudad</label>
                {editingProfile ? (
                  <input
                    value={profileForm.ciudad}
                    onChange={(e) => setProfileForm((p) => ({ ...p, ciudad: e.target.value }))}
                  />
                ) : (
                  <div className="val">{profile?.ciudad || '—'}</div>
                )}
              </div>
              <div className="fld" style={{ gridColumn: '1 / -1' }}>
                <label>Dirección</label>
                {editingProfile ? (
                  <input
                    value={profileForm.direccionResidencia}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, direccionResidencia: e.target.value }))
                    }
                  />
                ) : (
                  <div className="val">{profile?.direccionResidencia || '—'}</div>
                )}
              </div>

              <div className="sec2">Datos laborales</div>
              <div className="fld ro">
                <label>Identificador de empleado</label>
                <div className="val">{empCode}</div>
              </div>
              <div className="fld ro">
                <label>Correo institucional</label>
                <div className="val">{profile?.correo || '—'}</div>
              </div>
              <div className="fld ro">
                <label>Cargo</label>
                <div className="val">Soporte técnico</div>
              </div>
              <div className="fld ro">
                <label>Nivel de servicio asignado</label>
                <div className="val">Soporte Técnico</div>
              </div>
              <div className="fld ro">
                <label>Fecha de ingreso</label>
                <div className="val">{formatNumericDate(profile?.fechaRegistro)}</div>
              </div>
              <div className="fld ro">
                <label>Estado</label>
                <div className="val">{profile?.estado === 'INACTIVO' ? 'Inactivo' : 'Activo'}</div>
              </div>
            </div>

            {editingProfile && (
              <div className="acts">
                <button
                  className="btn sec"
                  type="button"
                  onClick={() => setModalState({ type: 'discardProfile' })}
                >
                  Cancelar
                </button>
                <button className="btn" type="button" disabled={busy} onClick={saveProfile}>
                  {busy ? 'Guardando…' : 'Guardar cambios'}
                </button>
              </div>
            )}
          </article>
        </section>
      )}
    </RoleLayout>
  );
}
