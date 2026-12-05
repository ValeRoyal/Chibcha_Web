import { useCallback, useEffect, useState } from 'react';
import {
  countryLabel,
  formatNumericDate,
  getJson,
  putJson,
  shortCode,
} from '../../api/client.js';
import { RoleLayout } from '../../components/RoleLayout.jsx';
import { GlobeIcon, HomeIcon, ProfileIcon, StarIcon } from '../../components/BrandIcons.jsx';

export function DistribuidorPortal({ user, onLogout }) {
  const [view, setView] = useState('inicio');
  const [activeNav, setActiveNav] = useState('inicio');
  const [flashCard, setFlashCard] = useState('');
  const [summary, setSummary] = useState(null);
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  }, []);

  const loadData = useCallback(async () => {
    const [resumen, perfil] = await Promise.all([
      getJson('/api/distribuidor/resumen'),
      getJson('/api/usuarios/perfil'),
    ]);
    setSummary(resumen);
    setProfile(perfil);
  }, []);

  useEffect(() => {
    loadData().catch((err) => showToast(err.message));
  }, [loadData, showToast]);

  const handleNavigate = (key) => {
    if (key === 'perfil') {
      setView('perfil');
      setActiveNav('perfil');
      setEditing(false);
      return;
    }
    if (key === 'inicio') {
      setView('inicio');
      setActiveNav('inicio');
      return;
    }
    setView('inicio');
    setActiveNav(key);
    const targetId = key === 'dominios' ? 'c-dominios' : 'c-categoria';
    window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setFlashCard(targetId);
      window.setTimeout(() => setFlashCard(''), 1400);
    }, 60);
  };

  const startEdit = () => {
    if (!profile) return;
    setForm({
      nombre: profile.nombre || '',
      apellidos: profile.apellidos || '',
      telefono: profile.telefono || '',
      pais: profile.pais ? String(profile.pais) : '170',
      ciudad: profile.ciudad || '',
      direccionResidencia: profile.direccionResidencia || '',
    });
    setEditing(true);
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
      setEditing(false);
      showToast('Datos básicos actualizados');
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const dist = summary?.distribuidor;
  const dominiosCount = dist?.cantidadDominiosAdministrados ?? 0;
  const isPremium = dist?.categoria === 'PREMIUM' || dominiosCount > 100;
  const pct = dist ? Math.round(Number(dist.porcentajeComision) * 100) : isPremium ? 15 : 10;
  const markerLeft = `calc(${Math.min((dominiosCount / 200) * 100, 98)}% - 2px)`;
  const disCode = shortCode('DIS', profile?.id || user?.id);

  const navItems = [
    { key: 'inicio', label: 'Inicio', icon: <HomeIcon /> },
    { key: 'perfil', label: 'Perfil', icon: <ProfileIcon /> },
    { key: 'dominios', label: 'Dominios administrados', icon: <GlobeIcon /> },
    { key: 'categoria', label: 'Categoría y comisión', icon: <StarIcon /> },
  ];

  const discardModal = modalOpen ? (
    <>
      <h3>¿Descartar los cambios?</h3>
      <p className="lead">Los datos que modificó no se guardarán.</p>
      <div className="ft">
        <button className="btn sec" type="button" onClick={() => setModalOpen(false)}>
          Seguir editando
        </button>
        <button
          className="btn"
          type="button"
          onClick={() => {
            setModalOpen(false);
            setEditing(false);
          }}
        >
          Descartar
        </button>
      </div>
    </>
  ) : null;

  return (
    <RoleLayout
      user={profile || user}
      roleTitle="Distribuidor"
      userCode={disCode}
      navItems={navItems}
      activeNav={activeNav}
      onNavigate={handleNavigate}
      onLogout={onLogout}
      mainBg={view === 'perfil' ? 'v-perfil' : 'v-inicio'}
      toast={toast}
      modal={discardModal}
      onCloseModal={() => setModalOpen(false)}
    >
      {view === 'inicio' && (
        <section className="view">
          <h1>Inicio</h1>
          <p className="sub">Resumen de su actividad como distribuidor.</p>
          <div className="grid">
            <article
              className={`card dcard${flashCard === 'c-dominios' ? ' flash' : ''}`}
              id="c-dominios"
            >
              <h2>Dominios administrados</h2>
              <div className="big">{dominiosCount}</div>
              <div className="cap">dominios bajo su administración</div>
            </article>

            <article
              className={`card ccard${flashCard === 'c-categoria' ? ' flash' : ''}`}
              id="c-categoria"
            >
              <h2>Categoría y comisión</h2>
              <div className="row">
                <div>
                  <div className="lab">Categoría actual</div>
                  <span className={`badge${isPremium ? ' prem' : ''}`}>
                    {isPremium ? 'PREMIUM' : 'BÁSICO'}
                  </span>
                </div>
                <div className="pct">
                  <span>{pct}%</span>
                  <small>de comisión</small>
                </div>
              </div>
              <p className="rel">
                Con <b>{dominiosCount} dominios</b> administrados, su categoría es{' '}
                <b>{isPremium ? 'PREMIUM' : 'BÁSICO'}</b>.
              </p>
              <div className="tr">
                <div className="mk" style={{ left: markerLeft }} />
              </div>
              <div className="sc">
                <span>0</span>
                <span>100</span>
                <span>más de 100</span>
              </div>
              <div className="rules" style={{ marginTop: 20 }}>
                <div className={`rule${!isPremium ? ' cur' : ''}`}>
                  <b>BÁSICO</b>
                  <span>Hasta 100 dominios</span>
                  <em>10%</em>
                </div>
                <div className={`rule${isPremium ? ' cur' : ''}`}>
                  <b>PREMIUM</b>
                  <span>Más de 100 dominios</span>
                  <em>15%</em>
                </div>
              </div>
              <p className="note">La categoría y la comisión las asigna automáticamente el sistema.</p>
            </article>
          </div>
        </section>
      )}

      {view === 'perfil' && (
        <section className="view">
          <div className="head">
            <div>
              <h1>Perfil</h1>
              <p className="sub" style={{ margin: 0 }}>
                Sus datos personales como distribuidor.
              </p>
            </div>
            {!editing && (
              <button className="btn" type="button" onClick={startEdit}>
                Modificar datos básicos
              </button>
            )}
          </div>

          <article className="card">
            <div className="pg">
              <div className="fld">
                <label>Nombres</label>
                {editing ? (
                  <input
                    value={form.nombre}
                    onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
                  />
                ) : (
                  <div className="val">{profile?.nombre || '—'}</div>
                )}
              </div>

              <div className="fld">
                <label>Apellidos</label>
                {editing ? (
                  <input
                    value={form.apellidos}
                    onChange={(e) => setForm((p) => ({ ...p, apellidos: e.target.value }))}
                  />
                ) : (
                  <div className="val">{profile?.apellidos || '—'}</div>
                )}
              </div>

              <div className="fld ro">
                <label>Número de documento</label>
                <div className="val">{profile?.identificacion || '—'}</div>
              </div>

              <div className="fld ro">
                <label>Correo electrónico</label>
                <div className="val">{profile?.correo || '—'}</div>
              </div>

              <div className="fld">
                <label>Teléfono</label>
                {editing ? (
                  <input
                    value={form.telefono}
                    onChange={(e) => setForm((p) => ({ ...p, telefono: e.target.value }))}
                  />
                ) : (
                  <div className="val">{profile?.telefono || '—'}</div>
                )}
              </div>

              <div className="fld">
                <label>{editing ? 'País (código numérico)' : 'País'}</label>
                {editing ? (
                  <input
                    type="number"
                    min="1"
                    value={form.pais}
                    onChange={(e) => setForm((p) => ({ ...p, pais: e.target.value }))}
                  />
                ) : (
                  <div className="val">{countryLabel(profile?.pais)}</div>
                )}
              </div>

              <div className="fld">
                <label>Ciudad</label>
                {editing ? (
                  <input
                    value={form.ciudad}
                    onChange={(e) => setForm((p) => ({ ...p, ciudad: e.target.value }))}
                  />
                ) : (
                  <div className="val">{profile?.ciudad || '—'}</div>
                )}
              </div>

              <div className="fld" style={{ gridColumn: '1 / -1' }}>
                <label>Dirección</label>
                {editing ? (
                  <input
                    value={form.direccionResidencia}
                    onChange={(e) => setForm((p) => ({ ...p, direccionResidencia: e.target.value }))}
                  />
                ) : (
                  <div className="val">{profile?.direccionResidencia || '—'}</div>
                )}
              </div>

              <div className="fld ro">
                <label>Identificador de distribuidor</label>
                <div className="val">{disCode}</div>
              </div>

              <div className="fld ro">
                <label>Fecha de registro</label>
                <div className="val">{formatNumericDate(profile?.fechaRegistro)}</div>
              </div>
            </div>

            {editing && (
              <div className="acts">
                <button className="btn sec" type="button" onClick={() => setModalOpen(true)}>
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
