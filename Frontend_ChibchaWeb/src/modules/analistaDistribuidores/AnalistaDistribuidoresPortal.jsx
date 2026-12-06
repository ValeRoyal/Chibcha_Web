import { useCallback, useEffect, useState } from 'react';
import {
  countryLabel,
  formatCop,
  formatNumericDate,
  getJson,
  postJson,
  putJson,
  shortCode,
} from '../../api/client.js';
import { RoleLayout } from '../../components/RoleLayout.jsx';
import { CheckSvg, HomeIcon, ProfileIcon, UsersIcon } from '../../components/BrandIcons.jsx';

const CHEQUE_STATUS_LABELS = {
  PENDIENTE: 'Pendiente de envío',
  ENVIADO: 'Enviado',
  FALLIDO: 'Fallido',
};

function catLabel(cat) {
  return cat === 'PREMIUM' ? 'Premium' : 'Básica';
}

export function AnalistaDistribuidoresPortal({ user, onLogout }) {
  const [view, setView] = useState('inicio');
  const [activeNav, setActiveNav] = useState('inicio');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileUpdated, setProfileUpdated] = useState(false);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [modalState, setModalState] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  }, []);

  useEffect(() => {
    setLoading(true);
    getJson('/api/analista/distribuidores')
      .then((data) => setRows(data || []))
      .catch((err) => showToast(err.message))
      .finally(() => setLoading(false));
    getJson('/api/usuarios/perfil').then(setProfile).catch(() => {});
  }, [showToast]);

  const navigate = (key) => {
    if (key === 'editar') {
      if (profile) {
        setForm({
          correo: profile.correo || '',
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
    if (key !== 'perfil') setProfileUpdated(false);
    setView(key);
    setActiveNav(key === 'detalle' ? 'dist' : key);
  };

  const openDistributor = async (id) => {
    try {
      const data = await getJson(`/api/analista/distribuidores/${id}/cheques`);
      setSelected(data);
      setView('detalle');
      setActiveNav('dist');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleGenerateCheque = async () => {
    if (!selected || busy) return;
    setBusy(true);
    try {
      const id = selected.distribuidor.id;
      const periodo = selected.liquidacion?.periodo ? String(selected.liquidacion.periodo) : undefined;
      const result = await postJson(`/api/analista/distribuidores/${id}/cheques`, periodo ? { periodo } : {});
      const refreshed = await getJson(`/api/analista/distribuidores/${id}/cheques`);
      setSelected(refreshed);
      setModalState({ type: 'genDone', result });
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
      form.correo !== (profile.correo || '') ||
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
        nombre: profile.nombre,
        apellidos: profile.apellidos,
        identificacion: profile.identificacion,
        correo: form.correo.trim() || profile.correo,
        pais: Number(form.pais) || profile.pais,
        ciudad: form.ciudad.trim() || profile.ciudad,
        direccionResidencia: form.direccionResidencia.trim(),
        telefono: form.telefono.trim() || profile.telefono,
      });
      setProfile(updated);
      setProfileUpdated(true);
      setView('perfil');
      setActiveNav('perfil');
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
    { key: 'dist', label: 'Consultar distribuidores', icon: <UsersIcon /> },
  ];

  const filtered = rows.filter((d) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [d.id, d.identificacion, d.nombre, d.apellidos, d.correo, d.categoria, d.cantidadDominiosAdministrados]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  let modalContent = null;
  if (modalState?.type === 'confirmGen' && selected) {
    const d = selected.distribuidor;
    const liq = selected.liquidacion;
    modalContent = (
      <>
        <h3>Generar cheque</h3>
        <p className="lead">Verifique la información del comprobante que se va a generar y enviar por correo.</p>
        <div className="sumy sumy-rows">
          <div>
            <span>Distribuidor beneficiario</span>
            <b>
              {d.nombre} {d.apellidos}
            </b>
          </div>
          <div>
            <span>Identificador del distribuidor</span>
            <b>{d.identificacion || shortCode('DIS', d.id)}</b>
          </div>
          <div>
            <span>Correo destinatario</span>
            <b>{d.correo}</b>
          </div>
          <div>
            <span>Periodo de pago</span>
            <b>{liq?.periodo || 'Periodo actual'}</b>
          </div>
          <div>
            <span>Valor de la comisión calculada</span>
            <b>{formatCop(liq?.valorComision || 0)}</b>
          </div>
          <div>
            <span>Categoría y comisión</span>
            <b>
              {catLabel(d.categoria)} · {Math.round(Number(d.porcentajeComision) * 100)} %
            </b>
          </div>
        </div>
        <p className="lead">
          Se generará el comprobante en PDF y su respaldo en XML, y se enviará adjunto al correo del distribuidor.
        </p>
        <div className="ft">
          <button className="btn sec" type="button" disabled={busy} onClick={() => setModalState(null)}>
            Cancelar
          </button>
          <button className="btn gr" type="button" disabled={busy} onClick={handleGenerateCheque}>
            {busy ? 'Generando…' : 'Confirmar'}
          </button>
        </div>
      </>
    );
  } else if (modalState?.type === 'genDone' && selected) {
    const d = selected.distribuidor;
    const res = modalState.result;
    const chq = res.cheque;
    modalContent = (
      <>
        <div className={`ok${res.correoEnviado ? '' : ' r'}`}>
          <CheckSvg />
        </div>
        <h3>{res.correoEnviado ? 'Cheque generado y enviado' : 'Cheque generado (envío de correo fallido)'}</h3>
        <p className="lead">
          {res.detalleEnvio}
        </p>
        <div className="sumy sumy-rows">
          <div>
            <span>Beneficiario</span>
            <b>
              {d.nombre} {d.apellidos} ({d.identificacion || shortCode('DIS', d.id)})
            </b>
          </div>
          <div>
            <span>Identificador del cheque</span>
            <b>{shortCode('CHQ', chq.id)}</b>
          </div>
          <div>
            <span>Fecha de generación</span>
            <b>{formatNumericDate(chq.fechaGeneracion)}</b>
          </div>
          <div>
            <span>Periodo de pago</span>
            <b>{String(chq.periodo)}</b>
          </div>
          <div>
            <span>Valor</span>
            <b>{formatCop(chq.valor)}</b>
          </div>
          <div>
            <span>Estado de envío</span>
            <b>
              <span className="b est">{CHEQUE_STATUS_LABELS[chq.estado] || chq.estado}</span>
            </b>
          </div>
        </div>
        <div className="ft">
          <a
            className="btn sec"
            href={`/api/analista/distribuidores/cheques/${chq.id}/pdf`}
            target="_blank"
            rel="noreferrer"
          >
            Descargar PDF
          </a>
          <a
            className="btn sec"
            href={`/api/analista/distribuidores/cheques/${chq.id}/xml`}
            download={res.documentoXml || `cheque-${shortCode('CHQ', chq.id)}.xml`}
          >
            Descargar XML
          </a>
          <button className="btn" type="button" onClick={() => setModalState(null)}>
            Volver al detalle del distribuidor
          </button>
        </div>
      </>
    );
  } else if (modalState?.type === 'doc' && selected) {
    const d = selected.distribuidor;
    const chq = modalState.cheque;
    modalContent = (
      <>
        <div className="paper">
          <div className="ph">
            <div>
              <b>ChibchaWeb</b>
              <small>Servicios de dominios y alojamiento web</small>
            </div>
            <small>{chq.documento || `cheque-${shortCode('CHQ', chq.id)}.pdf`}</small>
          </div>
          <h4>Comprobante de pago (cheque)</h4>
          <dl>
            <dt>Beneficiario</dt>
            <dd>
              {d.nombre} {d.apellidos}
            </dd>
            <dt>Distribuidor</dt>
            <dd>{d.identificacion || shortCode('DIS', d.id)}</dd>
            <dt>Identificador del cheque</dt>
            <dd>{shortCode('CHQ', chq.id)}</dd>
            <dt>Periodo de pago</dt>
            <dd>{String(chq.periodo)}</dd>
            <dt>Valor</dt>
            <dd>{formatCop(chq.valor)}</dd>
            <dt>Estado de envío</dt>
            <dd>{CHEQUE_STATUS_LABELS[chq.estado] || chq.estado}</dd>
            <dt>Fecha de generación</dt>
            <dd>{formatNumericDate(chq.fechaGeneracion)}</dd>
          </dl>
        </div>
        <div className="ft">
          <a
            className="btn sec"
            href={`/api/analista/distribuidores/cheques/${chq.id}/pdf`}
            target="_blank"
            rel="noreferrer"
          >
            Abrir PDF
          </a>
          <a
            className="btn sec"
            href={`/api/analista/distribuidores/cheques/${chq.id}/xml`}
            download={`cheque-${shortCode('CHQ', chq.id)}.xml`}
          >
            Descargar XML
          </a>
          <button className="btn" type="button" onClick={() => setModalState(null)}>
            Cerrar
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
      roleTitle="Analista de Distribuidores"
      userCode={usrCode}
      navItems={navItems}
      activeNav={activeNav}
      onNavigate={navigate}
      onLogout={onLogout}
      mainBg={view === 'perfil' || view === 'dist' ? 'bg-b' : 'bg-a'}
      toast={toast}
      modal={modalContent}
      onCloseModal={() => setModalState(null)}
    >
      {view === 'inicio' && (
        <section className="view">
          <h1>Inicio</h1>
          <p className="sub">Panel principal del Analista de Distribuidores.</p>
          <div className="hero">
            <span className="chip">Analista de Distribuidores</span>
            <h2>Bienvenida/o, {activeUser?.nombre}</h2>
            <p>
              Desde aquí consulta la información de los distribuidores de ChibchaWeb. Sus responsabilidades son:
            </p>
            <ul>
              <li>Consultar los distribuidores registrados.</li>
              <li>Revisar las comisiones calculadas por el sistema.</li>
              <li>Consultar los cheques generados para el pago de esas comisiones.</li>
            </ul>
          </div>
          <div className="g2">
            <button className="go" type="button" onClick={() => navigate('perfil')}>
              <ProfileIcon />
              <b>Perfil</b>
              <span>Consulte y actualice sus datos de contacto.</span>
            </button>
            <button className="go" type="button" onClick={() => navigate('dist')}>
              <UsersIcon />
              <b>Consultar distribuidores</b>
              <span>Revise distribuidores, comisiones y cheques.</span>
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
              Modificar datos del analista
            </button>
          </div>
          {profileUpdated && <div className="okb">Sus datos fueron actualizados correctamente.</div>}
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
                <label>Identificador del usuario</label>
                <div className="val">{profile?.identificacion || usrCode}</div>
              </div>
              <div className="fld">
                <label>Rol</label>
                <div className="val">Analista de Distribuidores</div>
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
          <h1>Modificar datos del analista</h1>
          <p className="sub">Actualice sus datos de contacto. Los campos bloqueados no se pueden modificar.</p>
          <article className="card">
            <div className="pg">
              <div className="sec2" style={{ marginTop: 0 }}>
                Datos de contacto
              </div>
              <div className="fld">
                <label>Correo electrónico</label>
                <input
                  value={form.correo || ''}
                  onChange={(e) => setForm((p) => ({ ...p, correo: e.target.value }))}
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
                <label>Nombre</label>
                <input disabled value={profile?.nombre || ''} />
              </div>
              <div className="fld">
                <label>Apellidos</label>
                <input disabled value={profile?.apellidos || ''} />
              </div>
              <div className="fld">
                <label>Identificador del usuario</label>
                <input disabled value={profile?.identificacion || usrCode} />
              </div>
              <div className="fld">
                <label>Rol</label>
                <input disabled value="Analista de Distribuidores" />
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
            <div className="note">La contraseña no se muestra ni se modifica desde este formulario.</div>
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

      {view === 'dist' && (
        <section className="view">
          <h1>Consultar distribuidores</h1>
          <p className="sub">Distribuidores registrados en ChibchaWeb.</p>
          <div className="sr">
            <input
              type="search"
              placeholder="Buscar distribuidor por identificador, nombre, correo o categoría"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="tw wide">
            <table>
              <thead>
                <tr>
                  <th>Identificador</th>
                  <th>Nombre</th>
                  <th>Apellidos</th>
                  <th>Correo electrónico</th>
                  <th>Categoría</th>
                  <th className="r">Dominios administrados</th>
                  <th className="r">Comisión</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="empty">
                      Cargando distribuidores…
                    </td>
                  </tr>
                ) : filtered.length ? (
                  filtered.map((d) => {
                    const cat = catLabel(d.categoria);
                    return (
                      <tr key={d.id}>
                        <td>
                          <span className="tid">{d.identificacion || shortCode('DIS', d.id)}</span>
                        </td>
                        <td>{d.nombre}</td>
                        <td>{d.apellidos}</td>
                        <td>{d.correo}</td>
                        <td>
                          <span className={`b cat-${cat}`}>{cat}</span>
                        </td>
                        <td className="r">
                          <b>{d.cantidadDominiosAdministrados}</b>
                        </td>
                        <td className="r">{Math.round(Number(d.porcentajeComision) * 100)} %</td>
                        <td>
                          <button
                            className="btn sm"
                            type="button"
                            onClick={() => openDistributor(d.id)}
                          >
                            Mostrar detalle del distribuidor
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="empty">
                      No se encontraron distribuidores.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {view === 'detalle' && selected && (
        <section className="view">
          <button className="back" type="button" onClick={() => navigate('dist')}>
            ← Volver a Consultar distribuidores
          </button>
          <div className="head">
            <div>
              <span className="tid">
                {selected.distribuidor.identificacion || shortCode('DIS', selected.distribuidor.id)}
              </span>
              <h1>
                {selected.distribuidor.nombre} {selected.distribuidor.apellidos}
              </h1>
            </div>
            <span className={`b cat-${catLabel(selected.distribuidor.categoria)}`}>
              {catLabel(selected.distribuidor.categoria)}
            </span>
          </div>

          <div className="stack">
            <article className="card">
              <h2>Información del distribuidor</h2>
              <div className="kpi" style={{ marginBottom: 20 }}>
                <div className="k">
                  <label>Categoría</label>
                  <b>{catLabel(selected.distribuidor.categoria)}</b>
                </div>
                <div className="k">
                  <label>Cantidad de dominios administrados</label>
                  <b>{selected.distribuidor.cantidadDominiosAdministrados}</b>
                </div>
              </div>
              <div className="pg">
                <div className="fld">
                  <label>Identificador del usuario</label>
                  <div className="val">
                    {selected.distribuidor.identificacion || shortCode('DIS', selected.distribuidor.id)}
                  </div>
                </div>
                <div className="fld">
                  <label>Nombre</label>
                  <div className="val">{selected.distribuidor.nombre}</div>
                </div>
                <div className="fld">
                  <label>Apellidos</label>
                  <div className="val">{selected.distribuidor.apellidos}</div>
                </div>
                <div className="fld">
                  <label>Correo electrónico</label>
                  <div className="val">{selected.distribuidor.correo}</div>
                </div>
              </div>
            </article>

            <article className="card">
              <h2>
                Liquidación de comisiones
                <span className="ro-pill">Calculada por el sistema · solo lectura</span>
              </h2>
              {selected.liquidacion && selected.liquidacion.dominiosActivos > 0 ? (
                <>
                  <div className="kpi">
                    <div className="k">
                      <label>Porcentaje de comisión aplicado</label>
                      <b>{Math.round(Number(selected.liquidacion.porcentajeComision) * 100)} %</b>
                    </div>
                    <div className="k v">
                      <label>Valor total de la comisión calculada</label>
                      <b>{formatCop(selected.liquidacion.valorComision)}</b>
                    </div>
                  </div>
                  <div className="pg" style={{ marginTop: 18 }}>
                    <div className="fld">
                      <label>Periodo de liquidación</label>
                      <div className="val">{String(selected.liquidacion.periodo)}</div>
                    </div>
                    <div className="fld">
                      <label>Categoría utilizada para el cálculo</label>
                      <div className="val">{catLabel(selected.liquidacion.categoria)}</div>
                    </div>
                    <div className="fld">
                      <label>Dominios activos considerados</label>
                      <div className="val">{selected.liquidacion.dominiosActivos}</div>
                    </div>
                    <div className="fld">
                      <label>Monto base de la comisión</label>
                      <div className="val">{formatCop(selected.liquidacion.montoBase)}</div>
                    </div>
                  </div>
                  <div className="note">
                    La categoría y el porcentaje de comisión los asigna el sistema según la cantidad de dominios
                    administrados ({selected.distribuidor.cantidadDominiosAdministrados}).
                  </div>
                </>
              ) : (
                <div className="msg">
                  No existe una comisión positiva calculada para el periodo actual (
                  {selected.liquidacion?.periodo || 'actual'}). Mientras el distribuidor no registre dominios
                  administrados no es posible generar un cheque.
                </div>
              )}
            </article>

            <article className="card">
              <h2>Cheques generados</h2>
              {selected.cheques?.length ? (
                <div className="tw sm">
                  <table>
                    <thead>
                      <tr>
                        <th>Identificador del cheque</th>
                        <th>Fecha de generación</th>
                        <th>Periodo de pago</th>
                        <th className="r">Valor</th>
                        <th>Estado de envío</th>
                        <th>Documento generado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selected.cheques.map((chq) => (
                        <tr key={chq.id}>
                          <td>
                            <span className="tid">{shortCode('CHQ', chq.id)}</span>
                          </td>
                          <td>{formatNumericDate(chq.fechaGeneracion)}</td>
                          <td>{String(chq.periodo)}</td>
                          <td className="r">{formatCop(chq.valor)}</td>
                          <td>
                            <span className="b est">
                              {CHEQUE_STATUS_LABELS[chq.estado] || chq.estado}
                            </span>
                          </td>
                          <td>
                            <button
                              className="lnk"
                              type="button"
                              onClick={() => setModalState({ type: 'doc', cheque: chq })}
                            >
                              {chq.documento || `cheque-${shortCode('CHQ', chq.id)}.pdf`}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="msg">Este distribuidor aún no tiene cheques generados.</div>
              )}
            </article>

            <div className="actbar">
              <span className="nt">
                {!selected.liquidacion || selected.liquidacion.dominiosActivos <= 0
                  ? 'No hay una comisión calculada para generar el cheque.'
                  : selected.liquidacion.chequeYaGenerado
                    ? `Ya existe un cheque generado para el periodo ${selected.liquidacion.periodo}.`
                    : 'El valor del cheque corresponde exactamente a la comisión calculada por el sistema.'}
              </span>
              <button
                className="btn gr"
                type="button"
                disabled={
                  busy ||
                  !selected.liquidacion ||
                  selected.liquidacion.dominiosActivos <= 0 ||
                  selected.liquidacion.chequeYaGenerado
                }
                onClick={() => setModalState({ type: 'confirmGen' })}
              >
                Generar cheque
              </button>
            </div>
          </div>
        </section>
      )}
    </RoleLayout>
  );
}
