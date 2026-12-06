import { useCallback, useEffect, useState } from 'react';
import {
  countryLabel,
  ESTADO_TICKET_LABELS,
  formatDateTime,
  formatNumericDate,
  getJson,
  NIVEL_LABELS,
  patchJson,
  postJson,
  PRIORIDAD_LABELS,
  putJson,
  ROLE_LABELS,
  ROLE_OPTIONS,
  shortCode,
  TIPO_ENTRADA_LABELS,
} from '../../api/client.js';
import { RoleLayout } from '../../components/RoleLayout.jsx';
import {
  CheckSvg,
  HomeIcon,
  ProfileIcon,
  SearchUsersIcon,
  TicketIcon,
  UserPlusIcon,
  UsersIcon,
} from '../../components/BrandIcons.jsx';

const PRIORITY_ORDER = { ALTA: 0, MEDIA: 1, BAJA: 2 };

export function AdminUsuariosPortal({ user, onLogout }) {
  const [view, setView] = useState('inicio');
  const [activeNav, setActiveNav] = useState('inicio');
  const [profile, setProfile] = useState(null);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userQuery, setUserQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketContext, setTicketContext] = useState(null);
  const [ticketRelatedUser, setTicketRelatedUser] = useState(null);
  const [ticketOps, setTicketOps] = useState({ modif: false, desact: false });

  // Forms
  const [profileForm, setProfileForm] = useState({});
  const [createForm, setCreateForm] = useState({
    nombre: '',
    apellidos: '',
    identificacion: '',
    correo: '',
    telefono: '',
    pais: '170',
    ciudad: '',
    direccionResidencia: '',
    contrasenia: '',
    rol: '',
  });
  const [modifyForm, setModifyForm] = useState({});
  const [assignRoleValue, setAssignRoleValue] = useState('');
  const [actionDecision, setActionDecision] = useState('');
  const [actionText, setActionText] = useState('');

  const [busy, setBusy] = useState(false);
  const [modalState, setModalState] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  }, []);

  const loadUsers = useCallback(async (q = '') => {
    setUsersLoading(true);
    try {
      const suffix = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
      const data = await getJson(`/api/admin/usuarios${suffix}`);
      setUsers(data || []);
    } finally {
      setUsersLoading(false);
    }
  }, []);

  const loadTickets = useCallback(async () => {
    setTicketsLoading(true);
    try {
      const data = await getJson('/api/admin/tickets');
      setTickets(data || []);
    } finally {
      setTicketsLoading(false);
    }
  }, []);

  useEffect(() => {
    getJson('/api/usuarios/perfil').then(setProfile).catch(() => {});
    loadUsers('').catch(() => {});
    loadTickets().catch(() => {});
  }, [loadUsers, loadTickets]);

  const navigate = (key) => {
    if (key === 'editperfil') {
      if (profile) {
        setProfileForm({
          nombre: profile.nombre || '',
          apellidos: profile.apellidos || '',
          telefono: profile.telefono || '',
          pais: profile.pais ? String(profile.pais) : '170',
          ciudad: profile.ciudad || '',
          direccionResidencia: profile.direccionResidencia || '',
        });
      }
      setView('editperfil');
      setActiveNav('perfil');
      return;
    }
    if (key === 'crear') {
      setCreateForm({
        nombre: '',
        apellidos: '',
        identificacion: '',
        correo: '',
        telefono: '',
        pais: '170',
        ciudad: '',
        direccionResidencia: '',
        contrasenia: '',
        rol: '',
      });
      setView('crear');
      setActiveNav('gestion');
      return;
    }
    if (key === 'usuarios') {
      setView('usuarios');
      setActiveNav('gestion');
      loadUsers(userQuery).catch((e) => showToast(e.message));
      return;
    }
    if (key === 'tickets') {
      setView('tickets');
      setActiveNav('tickets');
      loadTickets().catch((e) => showToast(e.message));
      return;
    }
    setView(key);
    setActiveNav(key);
  };

  const openUserDetail = async (id, fromTicket = false) => {
    try {
      const account = await getJson(`/api/admin/usuarios/${id}`);
      setSelectedUser(account);
      setAssignRoleValue('');
      if (!fromTicket) {
        setView('usuario');
        setActiveNav('gestion');
      }
      return account;
    } catch (err) {
      showToast(err.message);
      return null;
    }
  };

  const openModifyUser = (account, linkedTicket = null) => {
    setSelectedUser(account);
    setModifyForm({
      nombre: account.nombre || '',
      apellidos: account.apellidos || '',
      identificacion: account.identificacion || '',
      correo: account.correo || '',
      telefono: account.telefono || '',
      pais: account.pais ? String(account.pais) : '170',
      ciudad: account.ciudad || '',
      direccionResidencia: account.direccionResidencia || '',
    });
    setView('modificar');
    setActiveNav(linkedTicket ? 'tickets' : 'gestion');
  };

  const openTicketDetail = async (id) => {
    try {
      const detail = await getJson(`/api/admin/tickets/${id}`);
      setSelectedTicket(detail);
      setTicketContext(detail);
      setTicketOps({ modif: false, desact: false });
      const matched = await getJson(
        `/api/admin/usuarios?q=${encodeURIComponent(detail.correoCliente || '')}`,
      ).catch(() => []);
      const exactUser =
        (matched || []).find(
          (u) => u.correo?.toLowerCase() === detail.correoCliente?.toLowerCase(),
        ) || (matched || [])[0] || null;
      setTicketRelatedUser(exactUser);
      setView('ticket');
      setActiveNav('tickets');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaveProfile = async () => {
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
      navigate('perfil');
      showToast('Datos básicos actualizados');
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateUser = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const created = await postJson('/api/admin/usuarios', {
        nombre: createForm.nombre.trim(),
        apellidos: createForm.apellidos.trim(),
        identificacion: createForm.identificacion.trim(),
        correo: createForm.correo.trim(),
        telefono: createForm.telefono.trim(),
        pais: Number(createForm.pais) || 170,
        ciudad: createForm.ciudad.trim(),
        direccionResidencia: createForm.direccionResidencia.trim(),
        contrasenia: createForm.contrasenia,
        rol: createForm.rol,
      });
      await loadUsers('');
      setSelectedUser(created);
      setModalState({ type: 'userCreated', account: created });
    } catch (err) {
      setModalState({ type: 'createError', message: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveModifiedUser = async () => {
    if (!selectedUser || busy) return;
    setBusy(true);
    try {
      const saved = await putJson(`/api/admin/usuarios/${selectedUser.id}`, {
        nombre: modifyForm.nombre.trim(),
        apellidos: modifyForm.apellidos.trim(),
        identificacion: modifyForm.identificacion.trim(),
        correo: modifyForm.correo.trim(),
        pais: Number(modifyForm.pais) || selectedUser.pais || 170,
        ciudad: modifyForm.ciudad.trim(),
        direccionResidencia: modifyForm.direccionResidencia.trim(),
        telefono: modifyForm.telefono.trim(),
      });
      setSelectedUser(saved);
      if (ticketRelatedUser?.id === saved.id) setTicketRelatedUser(saved);
      if (ticketContext) setTicketOps((p) => ({ ...p, modif: true }));
      await loadUsers(userQuery);
      setModalState({ type: 'userModified', account: saved, fromTicket: Boolean(ticketContext && view === 'modificar') });
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAssignRole = async () => {
    if (!selectedUser || !assignRoleValue || busy) return;
    setBusy(true);
    try {
      const saved = await patchJson(`/api/admin/usuarios/${selectedUser.id}/rol`, {
        rol: assignRoleValue,
      });
      setSelectedUser(saved);
      setAssignRoleValue('');
      await loadUsers(userQuery);
      showToast('Rol asignado correctamente');
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeactivateUser = async (account, fromTicket = false) => {
    if (busy) return;
    setBusy(true);
    try {
      await patchJson(`/api/admin/usuarios/${account.id}/desactivar`);
      const refreshed = { ...account, estado: 'INACTIVO' };
      setSelectedUser(refreshed);
      if (ticketRelatedUser?.id === refreshed.id) setTicketRelatedUser(refreshed);
      if (fromTicket) setTicketOps((p) => ({ ...p, desact: true }));
      await loadUsers(userQuery);
      setModalState({ type: 'userDeactivated', account: refreshed, fromTicket });
    } catch (err) {
      showToast(err.message);
      setModalState(null);
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterAction = async () => {
    if (!selectedTicket || !actionText.trim() || busy) return;
    setBusy(true);
    try {
      const prefix = actionDecision ? `Solicitud ${actionDecision.toLowerCase()}. ` : '';
      const updated = await postJson(`/api/soporte/tickets/${selectedTicket.id}/comentarios`, {
        contenido: `${prefix}${actionText.trim()}`,
      });
      setSelectedTicket(updated);
      setTicketContext(updated);
      await loadTickets();
      setView('ticket');
      setActiveNav('tickets');
      showToast('Acción registrada en el historial del ticket');
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleReturnTicket = async () => {
    if (!selectedTicket || busy) return;
    setBusy(true);
    try {
      await postJson(`/api/soporte/tickets/${selectedTicket.id}/comentarios`, {
        contenido: 'Ticket devuelto a Soporte Técnico por el Administrador de Usuarios.',
      });
      await patchJson(`/api/soporte/tickets/${selectedTicket.id}/nivel`, {
        nivel: 'SOPORTE_TECNICO',
      });
      await loadTickets();
      setTicketContext(null);
      setSelectedTicket(null);
      setModalState({ type: 'ticketReturned' });
    } catch (err) {
      showToast(err.message);
      setModalState(null);
    } finally {
      setBusy(false);
    }
  };

  const activeUser = profile || user;
  const usrCode = shortCode('USR', activeUser?.id);
  const navItems = [
    { key: 'inicio', label: 'Inicio', icon: <HomeIcon /> },
    { key: 'perfil', label: 'Perfil', icon: <ProfileIcon /> },
    { key: 'gestion', label: 'Gestión de usuarios', icon: <UsersIcon /> },
    { key: 'tickets', label: 'Consultar tickets pendientes', icon: <TicketIcon /> },
  ];

  const renderStateBadge = (estado) => {
    const label = estado === 'INACTIVO' ? 'Inactivo' : 'Activo';
    return <span className={`b ea-${label}`}>{label}</span>;
  };

  const renderUserFieldsGrid = (u, idFirst = false) => (
    <div className="pg">
      {idFirst && (
        <div className="fld">
          <label>Identificador del usuario</label>
          <div className="val">{u.identificacion || shortCode('USR', u.id)}</div>
        </div>
      )}
      <div className="fld">
        <label>Nombre</label>
        <div className="val">{u.nombre || '—'}</div>
      </div>
      <div className="fld">
        <label>Apellidos</label>
        <div className="val">{u.apellidos || '—'}</div>
      </div>
      <div className="fld">
        <label>Correo electrónico</label>
        <div className="val">{u.correo || '—'}</div>
      </div>
      <div className="fld">
        <label>Teléfono</label>
        <div className="val">{u.telefono || '—'}</div>
      </div>
      <div className="fld">
        <label>País</label>
        <div className="val">{countryLabel(u.pais)}</div>
      </div>
      <div className="fld">
        <label>Ciudad</label>
        <div className="val">{u.ciudad || '—'}</div>
      </div>
      <div className="fld" style={{ gridColumn: '1 / -1' }}>
        <label>Dirección de residencia</label>
        <div className="val">{u.direccionResidencia || '—'}</div>
      </div>
      {!idFirst && (
        <div className="fld">
          <label>Identificador del usuario</label>
          <div className="val">{u.identificacion || shortCode('USR', u.id)}</div>
        </div>
      )}
      <div className="fld">
        <label>Rol</label>
        <div className="val">{ROLE_LABELS[u.rol] || u.rol || 'Sin asignar'}</div>
      </div>
      <div className="fld">
        <label>Fecha de registro</label>
        <div className="val">{formatNumericDate(u.fechaRegistro)}</div>
      </div>
      <div className="fld">
        <label>Estado del usuario</label>
        <div className="val">{renderStateBadge(u.estado)}</div>
      </div>
    </div>
  );

  const filteredUsers = users.filter((u) => {
    const q = userQuery.trim().toLowerCase();
    if (!q) return true;
    return [
      u.identificacion,
      u.nombre,
      u.apellidos,
      u.correo,
      u.telefono,
      ROLE_LABELS[u.rol] || u.rol,
      u.estado,
    ]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  const sortedTickets = [...tickets].sort(
    (a, b) => (PRIORITY_ORDER[a.prioridad] ?? 9) - (PRIORITY_ORDER[b.prioridad] ?? 9),
  );

  const createRequired = ['nombre', 'apellidos', 'identificacion', 'correo', 'telefono', 'pais', 'ciudad', 'contrasenia', 'rol'];
  const createValid = createRequired.every((k) => String(createForm[k] ?? '').trim());

  const contextBar =
    ticketContext && view !== 'ticket' ? (
      <div className="ctxbar">
        <span>
          Atendiendo el ticket <b>{shortCode('T', ticketContext.id)}</b> · {ticketContext.asunto}
        </span>
        <button
          type="button"
          onClick={() => {
            setView('ticket');
            setActiveNav('tickets');
          }}
        >
          Volver al ticket
        </button>
        <button
          className="x"
          type="button"
          aria-label="Descartar contexto del ticket"
          onClick={() => setTicketContext(null)}
        >
          ✕
        </button>
      </div>
    ) : null;

  let modalContent = null;
  if (modalState?.type === 'discardProfile') {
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
  } else if (modalState?.type === 'confirmCreate') {
    const c = createForm;
    modalContent = (
      <>
        <h3>Confirmar creación de usuario</h3>
        <p className="lead">Verifica los datos antes de registrar la cuenta en el sistema.</p>
        <div className="sumy">
          <b>{c.identificacion.trim()}</b> · {c.nombre.trim()} {c.apellidos.trim()}
          <br />
          {c.correo.trim()} · {c.telefono.trim()}
          <br />
          Rol: {ROLE_LABELS[c.rol] || c.rol} · {countryLabel(c.pais)} ({c.ciudad.trim()})
        </div>
        <div className="ft">
          <button className="btn sec" type="button" onClick={() => setModalState(null)}>
            Volver
          </button>
          <button
            className="btn"
            type="button"
            disabled={busy}
            onClick={() => {
              setModalState(null);
              handleCreateUser();
            }}
          >
            {busy ? 'Creando…' : 'Confirmar creación'}
          </button>
        </div>
      </>
    );
  } else if (modalState?.type === 'createError') {
    modalContent = (
      <>
        <h3>No fue posible crear el usuario</h3>
        <p className="lead">{modalState.message}</p>
        <div className="ft">
          <button className="btn" type="button" onClick={() => setModalState(null)}>
            Entendido
          </button>
        </div>
      </>
    );
  } else if (modalState?.type === 'userCreated') {
    const a = modalState.account;
    modalContent = (
      <>
        <div className="ok">
          <CheckSvg />
        </div>
        <h3>Usuario creado</h3>
        <p className="lead">La cuenta fue registrada correctamente.</p>
        <div className="sumy">
          <b>{a.identificacion}</b> · {a.nombre} {a.apellidos}
          <br />
          {a.correo}
          <br />
          Rol: {ROLE_LABELS[a.rol] || a.rol} · Estado: {a.estado === 'INACTIVO' ? 'Inactivo' : 'Activo'}
        </div>
        <div className="ft">
          <button
            className="btn sec"
            type="button"
            onClick={() => {
              setModalState(null);
              navigate('gestion');
            }}
          >
            Volver a Gestión de usuarios
          </button>
          <button
            className="btn"
            type="button"
            onClick={() => {
              setModalState(null);
              setView('usuario');
              setActiveNav('gestion');
            }}
          >
            Consultar detalle del usuario
          </button>
        </div>
      </>
    );
  } else if (modalState?.type === 'userModified') {
    const a = modalState.account;
    const fromT = Boolean(ticketContext);
    modalContent = (
      <>
        <div className="ok">
          <CheckSvg />
        </div>
        <h3>Usuario actualizado</h3>
        <div className="sumy">
          <b>{a.identificacion}</b> · {a.nombre} {a.apellidos}
          <br />
          {a.correo}
          {fromT && (
            <>
              <br />
              Ticket relacionado: <b>{shortCode('T', ticketContext.id)}</b>
            </>
          )}
        </div>
        <div className="ft">
          {fromT ? (
            <>
              <button
                className="btn sec"
                type="button"
                onClick={() => {
                  setModalState(null);
                  setView('gestionar');
                  setActiveNav('tickets');
                }}
              >
                Volver a Gestionar usuario relacionado
              </button>
              <button
                className="btn"
                type="button"
                onClick={() => {
                  setModalState(null);
                  setView('ticket');
                  setActiveNav('tickets');
                }}
              >
                Volver al detalle del ticket
              </button>
            </>
          ) : (
            <button
              className="btn"
              type="button"
              onClick={() => {
                setModalState(null);
                setView('usuario');
                setActiveNav('gestion');
              }}
            >
              Consultar detalle del usuario
            </button>
          )}
        </div>
      </>
    );
  } else if (modalState?.type === 'confirmDeactivate') {
    const a = modalState.account;
    const fromT = modalState.fromTicket;
    modalContent = (
      <>
        <h3>Desactivar usuario</h3>
        <div className="sumy">
          <b>{a.identificacion}</b> · {a.nombre} {a.apellidos}
          <br />
          {a.correo} · {a.telefono || 'Sin teléfono'}
          <br />
          Rol: {ROLE_LABELS[a.rol] || a.rol} · Ubicación: {a.ciudad || '—'}, {countryLabel(a.pais)}
          <br />
          Estado actual: {a.estado === 'INACTIVO' ? 'Inactivo' : 'Activo'}
          {fromT && ticketContext && (
            <>
              <br />
              Ticket relacionado: <b>{shortCode('T', ticketContext.id)}</b>
            </>
          )}
        </div>
        <p className="lead">
          Esta operación cambia el estado de la cuenta a <b>Inactivo</b>. No equivale a eliminar físicamente
          el registro de la base de datos.
        </p>
        <div className="ft">
          <button className="btn sec" type="button" onClick={() => setModalState(null)}>
            Cancelar
          </button>
          <button
            className="btn"
            type="button"
            disabled={busy}
            onClick={() => handleDeactivateUser(a, fromT)}
          >
            {busy ? 'Desactivando…' : 'Confirmar'}
          </button>
        </div>
      </>
    );
  } else if (modalState?.type === 'userDeactivated') {
    const fromT = modalState.fromTicket;
    modalContent = (
      <>
        <div className="ok r">
          <CheckSvg />
        </div>
        <h3>Cuenta desactivada</h3>
        <ul className="steps">
          <li>
            <CheckSvg />
            Estado de la cuenta actualizado a <b>Inactivo</b>
          </li>
          <li>
            <CheckSvg />
            El registro se conserva en el sistema
          </li>
          {fromT && ticketContext && (
            <li>
              <CheckSvg />
              Operación vinculada al ticket <b>{shortCode('T', ticketContext.id)}</b>
            </li>
          )}
        </ul>
        <div className="ft">
          {fromT ? (
            <>
              <button
                className="btn sec"
                type="button"
                onClick={() => {
                  setModalState(null);
                  setView('gestionar');
                  setActiveNav('tickets');
                }}
              >
                Volver a Gestionar usuario relacionado
              </button>
              <button
                className="btn"
                type="button"
                onClick={() => {
                  setModalState(null);
                  setView('ticket');
                  setActiveNav('tickets');
                }}
              >
                Volver al detalle del ticket
              </button>
            </>
          ) : (
            <button
              className="btn"
              type="button"
              onClick={() => {
                setModalState(null);
                setView('usuario');
                setActiveNav('gestion');
              }}
            >
              Consultar detalle del usuario
            </button>
          )}
        </div>
      </>
    );
  } else if (modalState?.type === 'confirmReturn' && selectedTicket) {
    modalContent = (
      <>
        <h3>Devolver a Soporte Técnico</h3>
        <div className="sumy">
          <b>{shortCode('T', selectedTicket.id)}</b> · {selectedTicket.asunto}
        </div>
        <p className="lead">
          El ticket volverá al flujo de atención de Soporte Técnico. Se conserva su identificador y todo el
          historial existente, y se registrará esta intervención administrativa.
        </p>
        <div className="ft">
          <button className="btn sec" type="button" onClick={() => setModalState(null)}>
            Cancelar
          </button>
          <button className="btn" type="button" disabled={busy} onClick={handleReturnTicket}>
            {busy ? 'Devolviendo…' : 'Confirmar devolución'}
          </button>
        </div>
      </>
    );
  } else if (modalState?.type === 'ticketReturned') {
    modalContent = (
      <>
        <div className="ok">
          <CheckSvg />
        </div>
        <h3>Ticket devuelto a Soporte Técnico</h3>
        <ul className="steps">
          <li>
            <CheckSvg />
            Historial del ticket conservado
          </li>
          <li>
            <CheckSvg />
            Intervención administrativa registrada
          </li>
          <li>
            <CheckSvg />
            El ticket vuelve al flujo de Soporte Técnico
          </li>
        </ul>
        <div className="ft">
          <button
            className="btn"
            type="button"
            onClick={() => {
              setModalState(null);
              navigate('tickets');
            }}
          >
            Volver a Consultar tickets pendientes
          </button>
        </div>
      </>
    );
  }

  return (
    <RoleLayout
      user={activeUser}
      roleTitle="Administrador de Usuarios"
      userCode={usrCode}
      navItems={navItems}
      activeNav={activeNav}
      onNavigate={navigate}
      onLogout={onLogout}
      mainBg={['perfil', 'gestion', 'usuarios', 'tickets'].includes(view) ? 'bg-b' : 'bg-a'}
      sidebarWidth="wide"
      contextBar={contextBar}
      toast={toast}
      modal={modalContent}
      onCloseModal={() => setModalState(null)}
    >
      {view === 'inicio' && (
        <section className="view">
          <h1>Inicio</h1>
          <p className="sub">Panel principal del Administrador de Usuarios.</p>
          <div className="hero">
            <span className="chip">Administrador de Usuarios</span>
            <h2>Bienvenida/o, {activeUser?.nombre}</h2>
            <p>
              Desde aquí administra las cuentas de ChibchaWeb y atiende los tickets que requieren intervención
              administrativa. Sus responsabilidades son:
            </p>
            <ul>
              <li>Crear, consultar y modificar cuentas de usuario, y desactivarlas cuando corresponda.</li>
              <li>Atender los tickets pendientes de gestión administrativa sobre una cuenta.</li>
              <li>Registrar las acciones realizadas o devolver el ticket a Soporte Técnico.</li>
            </ul>
          </div>
          <div className="g3">
            <button className="go" type="button" onClick={() => navigate('perfil')}>
              <ProfileIcon />
              <b>Perfil</b>
              <span>Consulte y actualice sus datos básicos.</span>
            </button>
            <button className="go" type="button" onClick={() => navigate('gestion')}>
              <UsersIcon />
              <b>Gestión de usuarios</b>
              <span>Cree y administre las cuentas registradas.</span>
            </button>
            <button className="go" type="button" onClick={() => navigate('tickets')}>
              <TicketIcon />
              <b>Consultar tickets pendientes</b>
              <span>Atienda los tickets que requieren intervención administrativa.</span>
            </button>
          </div>
        </section>
      )}

      {view === 'perfil' && profile && (
        <section className="view">
          <div className="head">
            <div>
              <h1>Perfil</h1>
              <p className="sub" style={{ margin: 0 }}>
                Sus datos registrados en el sistema.
              </p>
            </div>
            <button className="btn" type="button" onClick={() => navigate('editperfil')}>
              Modificar datos básicos
            </button>
          </div>
          <article className="card">{renderUserFieldsGrid(profile, false)}</article>
        </section>
      )}

      {view === 'editperfil' && profile && (
        <section className="view">
          <button className="back" type="button" onClick={() => navigate('perfil')}>
            ← Volver a Perfil
          </button>
          <h1>Modificar datos básicos</h1>
          <p className="sub">
            Actualice sus datos básicos. Los campos bloqueados no se pueden modificar desde esta opción.
          </p>
          <article className="card">
            <div className="pg">
              <div className="fld">
                <label>Nombre</label>
                <input
                  value={profileForm.nombre || ''}
                  onChange={(e) => setProfileForm((p) => ({ ...p, nombre: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Apellidos</label>
                <input
                  value={profileForm.apellidos || ''}
                  onChange={(e) => setProfileForm((p) => ({ ...p, apellidos: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Correo electrónico</label>
                <input disabled value={profile.correo || ''} />
              </div>
              <div className="fld">
                <label>Teléfono</label>
                <input
                  value={profileForm.telefono || ''}
                  onChange={(e) => setProfileForm((p) => ({ ...p, telefono: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>País (código numérico)</label>
                <input
                  type="number"
                  min="1"
                  value={profileForm.pais || ''}
                  onChange={(e) => setProfileForm((p) => ({ ...p, pais: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Ciudad</label>
                <input
                  value={profileForm.ciudad || ''}
                  onChange={(e) => setProfileForm((p) => ({ ...p, ciudad: e.target.value }))}
                />
              </div>
              <div className="fld" style={{ gridColumn: '1 / -1' }}>
                <label>Dirección de residencia</label>
                <input
                  value={profileForm.direccionResidencia || ''}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, direccionResidencia: e.target.value }))
                  }
                />
              </div>

              <div className="sec2">No editables</div>
              <div className="fld">
                <label>Identificador del usuario</label>
                <input disabled value={profile.identificacion || usrCode} />
              </div>
              <div className="fld">
                <label>Rol</label>
                <input disabled value={ROLE_LABELS[profile.rol] || profile.rol || '—'} />
              </div>
              <div className="fld">
                <label>Fecha de registro</label>
                <input disabled value={formatNumericDate(profile.fechaRegistro)} />
              </div>
              <div className="fld">
                <label>Estado del usuario</label>
                <input disabled value={profile.estado === 'INACTIVO' ? 'Inactivo' : 'Activo'} />
              </div>
            </div>
            <div className="note" style={{ marginTop: 14 }}>
              La contraseña no se muestra ni se modifica desde este formulario.
            </div>
            <div className="acts">
              <button
                className="btn sec"
                type="button"
                onClick={() => setModalState({ type: 'discardProfile' })}
              >
                Cancelar
              </button>
              <button className="btn" type="button" disabled={busy} onClick={handleSaveProfile}>
                {busy ? 'Guardando…' : 'Guardar cambios'}
              </button>
            </div>
          </article>
        </section>
      )}

      {view === 'gestion' && (
        <section className="view">
          <h1>Gestión de usuarios</h1>
          <p className="sub">Administre las cuentas registradas en ChibchaWeb.</p>
          <div className="g2">
            <button className="go" type="button" onClick={() => navigate('crear')}>
              <UserPlusIcon />
              <b>Crear usuario</b>
              <span>Registre una cuenta de empleado o distribuidor.</span>
            </button>
            <button className="go" type="button" onClick={() => navigate('usuarios')}>
              <SearchUsersIcon />
              <b>Consultar usuarios</b>
              <span>Busque y revise los usuarios registrados.</span>
            </button>
          </div>
        </section>
      )}

      {view === 'crear' && (
        <section className="view">
          <button className="back" type="button" onClick={() => navigate('gestion')}>
            ← Volver a Gestión de usuarios
          </button>
          <h1>Crear usuario</h1>
          <p className="sub">
            Registre una cuenta de empleado o distribuidor. Los clientes se registran por autorregistro.
          </p>
          <article className="card">
            <div className="pg">
              <div className="sec2" style={{ marginTop: 0 }}>
                Información personal
              </div>
              <div className="fld">
                <label>Nombre</label>
                <input
                  value={createForm.nombre}
                  onChange={(e) => setCreateForm((p) => ({ ...p, nombre: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Apellidos</label>
                <input
                  value={createForm.apellidos}
                  onChange={(e) => setCreateForm((p) => ({ ...p, apellidos: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Identificación del usuario</label>
                <input
                  value={createForm.identificacion}
                  onChange={(e) => setCreateForm((p) => ({ ...p, identificacion: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Correo electrónico</label>
                <input
                  type="email"
                  value={createForm.correo}
                  onChange={(e) => setCreateForm((p) => ({ ...p, correo: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Teléfono</label>
                <input
                  type="tel"
                  value={createForm.telefono}
                  onChange={(e) => setCreateForm((p) => ({ ...p, telefono: e.target.value }))}
                />
              </div>

              <div className="sec2">Información de ubicación</div>
              <div className="fld">
                <label>País (código numérico)</label>
                <input
                  type="number"
                  min="1"
                  value={createForm.pais}
                  onChange={(e) => setCreateForm((p) => ({ ...p, pais: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Ciudad</label>
                <input
                  value={createForm.ciudad}
                  onChange={(e) => setCreateForm((p) => ({ ...p, ciudad: e.target.value }))}
                />
              </div>
              <div className="fld" style={{ gridColumn: '1 / -1' }}>
                <label>Dirección de residencia</label>
                <input
                  value={createForm.direccionResidencia}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, direccionResidencia: e.target.value }))
                  }
                />
              </div>

              <div className="sec2">Credenciales y configuración de cuenta</div>
              <div className="fld">
                <label>Contraseña inicial</label>
                <input
                  type="password"
                  value={createForm.contrasenia}
                  onChange={(e) => setCreateForm((p) => ({ ...p, contrasenia: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Rol</label>
                <select
                  value={createForm.rol}
                  onChange={(e) => setCreateForm((p) => ({ ...p, rol: e.target.value }))}
                >
                  <option value="">Seleccione un rol</option>
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="acts">
              <button className="btn sec" type="button" onClick={() => navigate('gestion')}>
                Cancelar
              </button>
              <button
                className="btn"
                type="button"
                disabled={!createValid || busy}
                onClick={() => setModalState({ type: 'confirmCreate' })}
              >
                {busy ? 'Creando…' : 'Crear usuario'}
              </button>
            </div>
          </article>
        </section>
      )}

      {view === 'usuarios' && (
        <section className="view">
          <button className="back" type="button" onClick={() => navigate('gestion')}>
            ← Volver a Gestión de usuarios
          </button>
          <h1>Consultar usuarios</h1>
          <p className="sub">Usuarios registrados: clientes, empleados y distribuidores.</p>
          <form
            className="sr"
            onSubmit={(e) => {
              e.preventDefault();
              loadUsers(userQuery).catch((err) => showToast(err.message));
            }}
          >
            <input
              type="search"
              placeholder="Buscar usuario por identificador, nombre, correo, teléfono o rol"
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
            />
            <button className="btn sm" type="submit" disabled={usersLoading}>
              Buscar
            </button>
            {userQuery.trim() !== '' && (
              <button
                className="btn sec sm"
                type="button"
                onClick={() => {
                  setUserQuery('');
                  loadUsers('').catch((err) => showToast(err.message));
                }}
              >
                Limpiar
              </button>
            )}
          </form>
          <div className="tw">
            <table>
              <thead>
                <tr>
                  <th>Identificador</th>
                  <th>Nombre completo</th>
                  <th>Correo electrónico</th>
                  <th>Teléfono</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {usersLoading ? (
                  <tr>
                    <td colSpan={7} className="empty">
                      Consultando usuarios…
                    </td>
                  </tr>
                ) : filteredUsers.length ? (
                  filteredUsers.map((u) => (
                    <tr className={u.estado === 'INACTIVO' ? 'ina' : ''} key={u.id}>
                      <td>
                        <span className="tid">{u.identificacion || shortCode('USR', u.id)}</span>
                      </td>
                      <td>
                        {u.nombre} {u.apellidos}
                      </td>
                      <td>{u.correo}</td>
                      <td>{u.telefono}</td>
                      <td>{ROLE_LABELS[u.rol] || u.rol || 'Sin asignar'}</td>
                      <td>{renderStateBadge(u.estado)}</td>
                      <td>
                        <button
                          className="btn sm"
                          type="button"
                          onClick={() => openUserDetail(u.id)}
                        >
                          Consultar detalle del usuario
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="empty">
                      No se encontraron usuarios.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {view === 'usuario' && selectedUser && (
        <section className="view">
          <button className="back" type="button" onClick={() => navigate('usuarios')}>
            ← Volver a Consultar usuarios
          </button>
          <div className="head">
            <div>
              <span className="tid">{selectedUser.identificacion || shortCode('USR', selectedUser.id)}</span>
              <h1>
                {selectedUser.nombre} {selectedUser.apellidos}
              </h1>
            </div>
            {renderStateBadge(selectedUser.estado)}
          </div>
          <article className="card">
            {renderUserFieldsGrid(selectedUser, true)}
            {!selectedUser.rol && (
              <div className="pg" style={{ marginTop: 18 }}>
                <div className="fld">
                  <label>Asignar rol a esta cuenta</label>
                  <select
                    value={assignRoleValue}
                    onChange={(e) => setAssignRoleValue(e.target.value)}
                  >
                    <option value="">Selecciona el rol</option>
                    <option value="CLIENTE">Cliente</option>
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="fld" style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <button
                    className="btn"
                    type="button"
                    disabled={busy || !assignRoleValue}
                    onClick={handleAssignRole}
                  >
                    Asignar rol
                  </button>
                </div>
              </div>
            )}
          </article>
          <div className="actbar">
            <button
              className="btn sec"
              type="button"
              onClick={() => openModifyUser(selectedUser, null)}
            >
              Modificar usuario
            </button>
            {selectedUser.estado === 'ACTIVO' && (
              <button
                className="btn"
                type="button"
                onClick={() =>
                  setModalState({ type: 'confirmDeactivate', account: selectedUser, fromTicket: false })
                }
              >
                Desactivar usuario
              </button>
            )}
          </div>
        </section>
      )}

      {view === 'modificar' && selectedUser && (
        <section className="view">
          <button
            className="back"
            type="button"
            onClick={() => {
              if (ticketContext) {
                setView('gestionar');
                setActiveNav('tickets');
              } else {
                setView('usuario');
                setActiveNav('gestion');
              }
            }}
          >
            ←{' '}
            {ticketContext
              ? 'Volver a Gestionar usuario relacionado'
              : 'Volver al detalle del usuario'}
          </button>
          <h1>Modificar usuario</h1>
          <p className="sub">Actualice los datos del usuario seleccionado.</p>

          {ticketContext && (
            <div className="ban">
              <b>Gestión vinculada al ticket {shortCode('T', ticketContext.id)}</b> ·{' '}
              {ticketContext.asunto}
              <br />
              Usuario relacionado: {selectedUser.nombre} {selectedUser.apellidos} (
              {selectedUser.identificacion})
            </div>
          )}

          <article className="card">
            <div className="pg">
              <div className="fld">
                <label>Nombre</label>
                <input
                  value={modifyForm.nombre || ''}
                  onChange={(e) => setModifyForm((p) => ({ ...p, nombre: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Apellidos</label>
                <input
                  value={modifyForm.apellidos || ''}
                  onChange={(e) => setModifyForm((p) => ({ ...p, apellidos: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Correo electrónico</label>
                <input
                  type="email"
                  value={modifyForm.correo || ''}
                  onChange={(e) => setModifyForm((p) => ({ ...p, correo: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Teléfono</label>
                <input
                  value={modifyForm.telefono || ''}
                  onChange={(e) => setModifyForm((p) => ({ ...p, telefono: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>País (código numérico)</label>
                <input
                  type="number"
                  min="1"
                  value={modifyForm.pais || ''}
                  onChange={(e) => setModifyForm((p) => ({ ...p, pais: e.target.value }))}
                />
              </div>
              <div className="fld">
                <label>Ciudad</label>
                <input
                  value={modifyForm.ciudad || ''}
                  onChange={(e) => setModifyForm((p) => ({ ...p, ciudad: e.target.value }))}
                />
              </div>
              <div className="fld" style={{ gridColumn: '1 / -1' }}>
                <label>Dirección de residencia</label>
                <input
                  value={modifyForm.direccionResidencia || ''}
                  onChange={(e) =>
                    setModifyForm((p) => ({ ...p, direccionResidencia: e.target.value }))
                  }
                />
              </div>

              <div className="sec2">Identificación y control del sistema (no editables)</div>
              <div className="fld">
                <label>Identificador del usuario</label>
                <input disabled value={selectedUser.identificacion || ''} />
              </div>
              <div className="fld">
                <label>Rol</label>
                <input disabled value={ROLE_LABELS[selectedUser.rol] || selectedUser.rol || '—'} />
              </div>
              <div className="fld">
                <label>Fecha de registro</label>
                <input disabled value={formatNumericDate(selectedUser.fechaRegistro)} />
              </div>
              <div className="fld">
                <label>Estado del usuario</label>
                <input disabled value={selectedUser.estado === 'INACTIVO' ? 'Inactivo' : 'Activo'} />
              </div>
            </div>
            <div className="note" style={{ marginTop: 14 }}>
              La contraseña no se muestra ni se modifica desde este formulario.
            </div>
            <div className="acts">
              <button
                className="btn sec"
                type="button"
                onClick={() => {
                  if (ticketContext) {
                    setView('gestionar');
                    setActiveNav('tickets');
                  } else {
                    setView('usuario');
                    setActiveNav('gestion');
                  }
                }}
              >
                Cancelar
              </button>
              <button
                className="btn"
                type="button"
                disabled={busy}
                onClick={handleSaveModifiedUser}
              >
                {busy ? 'Guardando…' : 'Guardar cambios'}
              </button>
            </div>
          </article>
        </section>
      )}

      {view === 'tickets' && (
        <section className="view">
          <h1>Consultar tickets pendientes</h1>
          <p className="sub">Tickets que requieren intervención administrativa.</p>
          <div className="q">
            {ticketsLoading ? (
              <div className="card empty">Cargando tickets…</div>
            ) : sortedTickets.length ? (
              sortedTickets.map((t) => {
                const prLabel = PRIORIDAD_LABELS[t.prioridad] || t.prioridad;
                return (
                  <article className="tk" key={t.id}>
                    <div>
                      <span className="tid">{shortCode('T', t.id)}</span>
                      <div className="tt">{t.asunto}</div>
                      <div className="td">{t.descripcion}</div>
                      <div className="meta">
                        <span>Cliente: {t.correoCliente}</span>
                        <span>Creado: {formatDateTime(t.fechaCreacion)}</span>
                        <span>Actualizado: {formatDateTime(t.fechaActualizacion)}</span>
                      </div>
                    </div>
                    <div className="rt">
                      <div className="bd">
                        <span className={`b pr-${prLabel}`}>Prioridad {prLabel}</span>
                        <span className="b es-t">
                          {ESTADO_TICKET_LABELS[t.estado] || t.estado}
                        </span>
                        <span className="b niv">{NIVEL_LABELS[t.nivel] || t.nivel}</span>
                      </div>
                      <button
                        className="btn sm"
                        type="button"
                        onClick={() => openTicketDetail(t.id)}
                      >
                        Consultar detalle del ticket
                      </button>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="card empty">No hay tickets pendientes de atención administrativa.</div>
            )}
          </div>
        </section>
      )}

      {view === 'ticket' && selectedTicket && (
        <section className="view">
          <button className="back" type="button" onClick={() => navigate('tickets')}>
            ← Volver a Consultar tickets pendientes
          </button>
          <div className="head">
            <div>
              <span className="tid">{shortCode('T', selectedTicket.id)}</span>
              <h1>{selectedTicket.asunto}</h1>
            </div>
          </div>

          <div className="dg">
            <div className="cl">
              <article className="card">
                <h2>Información general del ticket</h2>
                <div className="info">
                  <div className="full">
                    <label>Descripción</label>
                    <div className="desc">{selectedTicket.descripcion}</div>
                  </div>
                  <div>
                    <label>Estado actual del ticket</label>
                    {ESTADO_TICKET_LABELS[selectedTicket.estado] || selectedTicket.estado}
                  </div>
                  <div>
                    <label>Prioridad</label>
                    {PRIORIDAD_LABELS[selectedTicket.prioridad] || selectedTicket.prioridad}
                  </div>
                  <div>
                    <label>Fecha de creación</label>
                    {formatDateTime(selectedTicket.fechaCreacion)}
                  </div>
                  <div>
                    <label>Fecha de actualización</label>
                    {formatDateTime(selectedTicket.fechaActualizacion)}
                  </div>
                  <div className="full">
                    <label>Nivel de soporte actual</label>
                    {NIVEL_LABELS[selectedTicket.nivel] || selectedTicket.nivel}
                  </div>
                </div>
              </article>

              <article className="card">
                <h2>Historial del ticket</h2>
                <ul className="tl">
                  {selectedTicket.historial?.map((h) => (
                    <li key={h.id}>
                      <div className="h">
                        <b>{h.autor}</b>
                        <span>{formatDateTime(h.fecha)}</span>
                        <span className="tipo">{TIPO_ENTRADA_LABELS[h.tipo] || h.tipo}</span>
                      </div>
                      <p>{h.contenido}</p>
                    </li>
                  ))}
                </ul>
              </article>
            </div>

            <div className="cl">
              <article className="card">
                <h2>Usuario relacionado</h2>
                {ticketRelatedUser ? (
                  <div className="info">
                    <div>
                      <label>Identificador</label>
                      {ticketRelatedUser.identificacion}
                    </div>
                    <div>
                      <label>Rol</label>
                      {ROLE_LABELS[ticketRelatedUser.rol] || ticketRelatedUser.rol}
                    </div>
                    <div className="full">
                      <label>Nombre completo</label>
                      {ticketRelatedUser.nombre} {ticketRelatedUser.apellidos}
                    </div>
                    <div className="full">
                      <label>Correo electrónico</label>
                      {ticketRelatedUser.correo}
                    </div>
                    <div>
                      <label>Teléfono</label>
                      {ticketRelatedUser.telefono}
                    </div>
                    <div>
                      <label>Estado de la cuenta</label>
                      {renderStateBadge(ticketRelatedUser.estado)}
                    </div>
                  </div>
                ) : (
                  <div className="info">
                    <div className="full">
                      <label>Correo del cliente</label>
                      {selectedTicket.correoCliente}
                    </div>
                  </div>
                )}
              </article>

              <article className="card acc">
                <h2>Acciones disponibles</h2>
                <button
                  className="btn"
                  type="button"
                  disabled={!ticketRelatedUser}
                  onClick={() => {
                    setTicketContext(selectedTicket);
                    setView('gestionar');
                    setActiveNav('tickets');
                  }}
                >
                  Gestionar usuario relacionado
                </button>
                <button
                  className="btn sec"
                  type="button"
                  onClick={() => {
                    setActionDecision('');
                    setActionText('');
                    setView('registrar');
                    setActiveNav('tickets');
                  }}
                >
                  Registrar acción
                </button>
                <button
                  className="btn sec"
                  type="button"
                  onClick={() => setModalState({ type: 'confirmReturn' })}
                >
                  Devolver a Soporte Técnico
                </button>
              </article>
            </div>
          </div>
        </section>
      )}

      {view === 'gestionar' && selectedTicket && ticketRelatedUser && (
        <section className="view">
          <button
            className="back"
            type="button"
            onClick={() => {
              setView('ticket');
              setActiveNav('tickets');
            }}
          >
            ← Volver al detalle del ticket
          </button>
          <h1>Gestionar usuario relacionado</h1>
          <p className="sub">Gestión administrativa de la cuenta vinculada al ticket.</p>

          <div className="g2">
            <article className="card">
              <h2>Ticket de origen</h2>
              <div className="info">
                <div>
                  <label>Identificador del ticket</label>
                  <span className="tid">{shortCode('T', selectedTicket.id)}</span>
                </div>
                <div>
                  <label>Categoría</label>
                  {selectedTicket.categoria || 'Administración'}
                </div>
                <div className="full">
                  <label>Asunto</label>
                  {selectedTicket.asunto}
                </div>
              </div>
            </article>

            <article className="card">
              <h2>Usuario relacionado</h2>
              <div className="info">
                <div>
                  <label>Identificador</label>
                  {ticketRelatedUser.identificacion}
                </div>
                <div>
                  <label>Rol</label>
                  {ROLE_LABELS[ticketRelatedUser.rol] || ticketRelatedUser.rol}
                </div>
                <div className="full">
                  <label>Nombre completo</label>
                  {ticketRelatedUser.nombre} {ticketRelatedUser.apellidos}
                </div>
                <div className="full">
                  <label>Correo electrónico</label>
                  {ticketRelatedUser.correo}
                </div>
                <div>
                  <label>Estado de la cuenta</label>
                  {renderStateBadge(ticketRelatedUser.estado)}
                </div>
              </div>
            </article>
          </div>

          {(ticketOps.modif || ticketOps.desact) && (
            <div className="ban" style={{ margin: '22px 0 0' }}>
              <b>Operaciones realizadas en esta gestión:</b>{' '}
              {[
                ticketOps.modif && 'Modificación de usuario realizada',
                ticketOps.desact && 'Desactivación de usuario realizada',
              ]
                .filter(Boolean)
                .join(' · ')}
              . Regrese al ticket y use Registrar acción para dejar constancia.
            </div>
          )}

          <div className="actbar">
            <span className="nt">
              Puede actualizar los datos de la cuenta o desactivarla según el requerimiento del ticket.
            </span>
            <button
              className="btn sec"
              type="button"
              onClick={() => openModifyUser(ticketRelatedUser, selectedTicket)}
            >
              Modificar usuario
            </button>
            <button
              className="btn"
              type="button"
              disabled={ticketRelatedUser.estado !== 'ACTIVO'}
              onClick={() =>
                setModalState({
                  type: 'confirmDeactivate',
                  account: ticketRelatedUser,
                  fromTicket: true,
                })
              }
            >
              Desactivar usuario
            </button>
          </div>
        </section>
      )}

      {view === 'registrar' && selectedTicket && (
        <section className="view">
          <button
            className="back"
            type="button"
            onClick={() => {
              setView('ticket');
              setActiveNav('tickets');
            }}
          >
            ← Volver al detalle del ticket
          </button>
          <h1>Registrar acción</h1>
          <p className="sub">
            Deje constancia de la intervención administrativa. Se agregará como una nueva entrada del historial.
          </p>

          <article className="card" style={{ marginBottom: 22 }}>
            <div className="info">
              <div>
                <label>Identificador del ticket</label>
                <span className="tid">{shortCode('T', selectedTicket.id)}</span>
              </div>
              <div>
                <label>Cliente</label>
                {selectedTicket.correoCliente}
              </div>
              <div className="full">
                <label>Asunto</label>
                {selectedTicket.asunto}
              </div>
              {ticketRelatedUser && (
                <div>
                  <label>Usuario relacionado</label>
                  {ticketRelatedUser.nombre} {ticketRelatedUser.apellidos} ({ticketRelatedUser.identificacion})
                </div>
              )}
              <div>
                <label>Acción administrativa realizada</label>
                {[
                  ticketOps.modif && 'Modificación de usuario realizada',
                  ticketOps.desact && 'Desactivación de usuario realizada',
                ]
                  .filter(Boolean)
                  .join(' · ') || 'Ninguna operación previa registrada en esta sesión'}
              </div>
            </div>
          </article>

          <article className="card">
            <div className="pg">
              <div className="fld full" style={{ gridColumn: '1 / -1' }}>
                <label>Decisión sobre la solicitud (opcional)</label>
                <div className="seg">
                  {['Aprobada', 'Rechazada'].map((dec) => (
                    <label key={dec}>
                      <input
                        type="radio"
                        name="dec"
                        value={dec}
                        checked={actionDecision === dec}
                        onChange={() => setActionDecision(dec)}
                      />
                      <span>{dec}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="fld" style={{ gridColumn: '1 / -1' }}>
                <label>Contenido de la intervención</label>
                <textarea
                  placeholder="Describa la acción o decisión; si rechaza, indique la explicación"
                  maxLength={950}
                  value={actionText}
                  onChange={(e) => setActionText(e.target.value)}
                />
              </div>
            </div>
            <div className="acts">
              <button
                className="btn sec"
                type="button"
                onClick={() => {
                  setView('ticket');
                  setActiveNav('tickets');
                }}
              >
                Cancelar
              </button>
              <button
                className="btn"
                type="button"
                disabled={busy || !actionText.trim()}
                onClick={handleRegisterAction}
              >
                {busy ? 'Registrando…' : 'Registrar acción'}
              </button>
            </div>
          </article>
        </section>
      )}
    </RoleLayout>
  );
}
