import { useEffect, useState } from 'react';
import { countryLabel, formatShortDate, putJson, shortCode } from '../../api/client.js';

const NAME_REGEX = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;

export function ClientePerfil({ profile, accountMeta, onSaved, onToast }) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [bannerError, setBannerError] = useState('');
  const [discardOpen, setDiscardOpen] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    nombre: '',
    apellidos: '',
    telefono: '',
    pais: '',
    ciudad: '',
    direccionResidencia: '',
  });

  useEffect(() => {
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
  }, [profile]);

  const isDirty = () => {
    if (!profile) return false;
    return (
      form.nombre.trim() !== (profile.nombre || '') ||
      form.apellidos.trim() !== (profile.apellidos || '') ||
      form.telefono.trim() !== (profile.telefono || '') ||
      String(form.pais).trim() !== String(profile.pais || '') ||
      form.ciudad.trim() !== (profile.ciudad || '') ||
      form.direccionResidencia.trim() !== (profile.direccionResidencia || '')
    );
  };

  const requestCancel = () => {
    if (busy) return;
    if (isDirty()) {
      setDiscardOpen(true);
    } else {
      setEditing(false);
      setErrors({});
      setBannerError('');
    }
  };

  const validate = () => {
    const next = {};
    if (!form.nombre.trim()) next.nombre = 'Ingresa tus nombres.';
    else if (!NAME_REGEX.test(form.nombre.trim())) {
      next.nombre = 'Solo se admiten letras, espacios, apóstrofes, puntos o guiones.';
    }

    if (!form.apellidos.trim()) next.apellidos = 'Ingresa tus apellidos.';
    else if (!NAME_REGEX.test(form.apellidos.trim())) {
      next.apellidos = 'Solo se admiten letras, espacios, apóstrofes, puntos o guiones.';
    }

    if (!/^\+?\d{7,15}$/.test(form.telefono.replace(/[\s-]/g, ''))) {
      next.telefono = 'Ingresa un teléfono válido (7 a 15 dígitos).';
    }

    const paisNum = Number(form.pais);
    if (!form.pais || Number.isNaN(paisNum) || paisNum < 1) {
      next.pais = 'Ingresa un código de país numérico válido.';
    }

    if (!form.ciudad.trim()) next.ciudad = 'Ingresa tu ciudad.';
    else if (!NAME_REGEX.test(form.ciudad.trim())) next.ciudad = 'Ingresa una ciudad válida.';

    if (form.direccionResidencia.trim() && form.direccionResidencia.trim().length < 5) {
      next.direccionResidencia = 'La dirección es demasiado corta.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing || busy || !validate()) return;
    setConfirmSaveOpen(true);
  };

  const executeSave = async () => {
    if (!editing || busy) return;
    setConfirmSaveOpen(false);
    setBusy(true);
    setBannerError('');
    try {
      const updated = await putJson('/api/usuarios/perfil', {
        nombre: form.nombre.trim(),
        apellidos: form.apellidos.trim(),
        identificacion: profile.identificacion,
        correo: profile.correo,
        pais: Number(form.pais),
        ciudad: form.ciudad.trim(),
        direccionResidencia: form.direccionResidencia.trim(),
        telefono: form.telefono.trim(),
      });
      await onSaved(updated);
      setEditing(false);
      onToast('Tus datos se actualizaron correctamente');
      window.scrollTo(0, 0);
    } catch (err) {
      setBannerError(
        err.message || 'No pudimos guardar tus cambios. Tus datos siguen en el formulario; inténtalo de nuevo.',
      );
    } finally {
      setBusy(false);
    }
  };

  const nr = (val) =>
    val && String(val).trim() ? val : <span className="nd">No registrado</span>;

  const clientCode = profile?.id ? shortCode('CLI', profile.id) : '—';
  const fechaReg = accountMeta?.fechaRegistro ? formatShortDate(accountMeta.fechaRegistro) : 'No disponible';
  const estado = accountMeta?.estado === 'INACTIVO' ? 'Inactiva' : 'Activa';

  return (
    <>
      <section id="v10">
        <div className="band">
          <div className="hd">
            <div>
              <h1>Mi perfil</h1>
              <p className="sub">Consulta tu información personal y administra los datos de tu cuenta.</p>
            </div>
            <button
              className="add"
              type="button"
              onClick={() => (editing ? requestCancel() : setEditing(true))}
            >
              {editing ? (
                <>
                  <svg className="i" viewBox="0 0 24 24">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                  Cancelar edición
                </>
              ) : (
                <>
                  <svg className="i" viewBox="0 0 24 24">
                    <path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16z" />
                    <path d="M13.5 6.5l4 4" />
                  </svg>
                  Editar perfil
                </>
              )}
            </button>
          </div>
        </div>

        <div className="body">
          <form onSubmit={handleSave} noValidate>
            <div className="pgrid">
              <div className="pcd">
                <h2>Información personal</h2>
                <div className="pg">
                  {editing ? (
                    <>
                      <div className="f">
                        <label htmlFor="p_nom">
                          Nombres<span className="rk">*</span>
                        </label>
                        <input
                          id="p_nom"
                          value={form.nombre}
                          aria-invalid={errors.nombre ? 'true' : 'false'}
                          onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
                        />
                        {errors.nombre && <div className="e">{errors.nombre}</div>}
                      </div>
                      <div className="f">
                        <label htmlFor="p_ape">
                          Apellidos<span className="rk">*</span>
                        </label>
                        <input
                          id="p_ape"
                          value={form.apellidos}
                          aria-invalid={errors.apellidos ? 'true' : 'false'}
                          onChange={(e) => setForm((p) => ({ ...p, apellidos: e.target.value }))}
                        />
                        {errors.apellidos && <div className="e">{errors.apellidos}</div>}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="pi">
                        <span className="k">Nombres</span>
                        <span className="v">{nr(profile?.nombre)}</span>
                      </div>
                      <div className="pi">
                        <span className="k">Apellidos</span>
                        <span className="v">{nr(profile?.apellidos)}</span>
                      </div>
                    </>
                  )}
                  <div className={`pi${editing ? ' ro' : ''}`}>
                    <span className="k">Número de documento</span>
                    <span className="v">{nr(profile?.identificacion)}</span>
                  </div>
                </div>
              </div>

              <div className="pcd acc">
                <h2>Información de la cuenta</h2>
                <div className="pg1">
                  <div className={`pi${editing ? ' ro' : ''}`}>
                    <span className="k">Identificador de cliente</span>
                    <span className="v">{clientCode}</span>
                  </div>
                  <div className={`pi${editing ? ' ro' : ''}`}>
                    <span className="k">Fecha de registro</span>
                    <span className="v">{fechaReg}</span>
                  </div>
                  <div className={`pi${editing ? ' ro' : ''}`}>
                    <span className="k">Estado de la cuenta</span>
                    <span className="v">
                      <span
                        className="bd s-re"
                        style={{ background: '#dfe9d4', color: '#2B3D30' }}
                      >
                        {estado}
                      </span>
                    </span>
                  </div>
                </div>
                <img src="/assets/drl-4.png" alt="" />
              </div>

              <div className="pcd wide">
                <h2>Información de contacto</h2>
                <div className="pg">
                  <div className={`pi${editing ? ' ro' : ''}`}>
                    <span className="k">Correo electrónico</span>
                    <span className="v">{nr(profile?.correo)}</span>
                  </div>

                  {editing ? (
                    <>
                      <div className="f">
                        <label htmlFor="p_tel">
                          Teléfono<span className="rk">*</span>
                        </label>
                        <input
                          id="p_tel"
                          type="tel"
                          value={form.telefono}
                          aria-invalid={errors.telefono ? 'true' : 'false'}
                          onChange={(e) => setForm((p) => ({ ...p, telefono: e.target.value }))}
                        />
                        {errors.telefono && <div className="e">{errors.telefono}</div>}
                      </div>
                      <div className="f">
                        <label htmlFor="p_pais">
                          País (código numérico)<span className="rk">*</span>
                        </label>
                        <input
                          id="p_pais"
                          type="number"
                          min="1"
                          value={form.pais}
                          aria-invalid={errors.pais ? 'true' : 'false'}
                          onChange={(e) => setForm((p) => ({ ...p, pais: e.target.value }))}
                        />
                        <div className="h">{countryLabel(form.pais)}</div>
                        {errors.pais && <div className="e">{errors.pais}</div>}
                      </div>
                      <div className="f">
                        <label htmlFor="p_ciu">
                          Ciudad<span className="rk">*</span>
                        </label>
                        <input
                          id="p_ciu"
                          value={form.ciudad}
                          aria-invalid={errors.ciudad ? 'true' : 'false'}
                          onChange={(e) => setForm((p) => ({ ...p, ciudad: e.target.value }))}
                        />
                        {errors.ciudad && <div className="e">{errors.ciudad}</div>}
                      </div>
                      <div className="f">
                        <label htmlFor="p_dir">Dirección de residencia</label>
                        <input
                          id="p_dir"
                          value={form.direccionResidencia}
                          aria-invalid={errors.direccionResidencia ? 'true' : 'false'}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, direccionResidencia: e.target.value }))
                          }
                        />
                        {errors.direccionResidencia && (
                          <div className="e">{errors.direccionResidencia}</div>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="pi">
                        <span className="k">Teléfono</span>
                        <span className="v">{nr(profile?.telefono)}</span>
                      </div>
                      <div className="pi">
                        <span className="k">País</span>
                        <span className="v">
                          {profile?.pais ? countryLabel(profile.pais) : <span className="nd">No registrado</span>}
                        </span>
                      </div>
                      <div className="pi">
                        <span className="k">Ciudad</span>
                        <span className="v">{nr(profile?.ciudad)}</span>
                      </div>
                      <div className="pi">
                        <span className="k">Dirección de residencia</span>
                        <span className="v">{nr(profile?.direccionResidencia)}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {bannerError && (
              <div className="bn show" role="alert" style={{ marginTop: 20 }}>
                {bannerError}
              </div>
            )}

            <div className="fb" hidden={!editing} style={{ marginTop: 20 }}>
              <button type="button" className="btn" onClick={requestCancel}>
                Cancelar
              </button>
              <button type="submit" className={`add${busy ? ' busy' : ''}`} disabled={busy}>
                <span className="sp" />
                <span>{busy ? 'Guardando…' : 'Guardar cambios'}</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      <div className={`scrim${discardOpen ? ' show' : ''}`} id="sc3" onClick={() => setDiscardOpen(false)} />
      <div
        className={`dlg${discardOpen ? ' show' : ''}`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dlgt"
      >
        <h2 id="dlgt">Tienes cambios sin guardar. ¿Deseas descartarlos?</h2>
        <div className="fb">
          <button className="btn" type="button" onClick={() => setDiscardOpen(false)}>
            Seguir editando
          </button>
          <button
            className="add"
            type="button"
            onClick={() => {
              setDiscardOpen(false);
              setEditing(false);
              setErrors({});
              setBannerError('');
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
            }}
          >
            Descartar cambios
          </button>
        </div>
      </div>

      <div
        className={`scrim${confirmSaveOpen ? ' show' : ''}`}
        onClick={() => !busy && setConfirmSaveOpen(false)}
      />
      <div
        className={`dlg${confirmSaveOpen ? ' show' : ''}`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dlg-save-profile"
      >
        <h2 id="dlg-save-profile">¿Confirmas actualizar los datos de tu perfil?</h2>
        <p style={{ margin: '0 0 18px', fontSize: '14.5px', lineHeight: 1.55 }}>
          <b>Nombre:</b> {form.nombre.trim()} {form.apellidos.trim()}
          <br />
          <b>Teléfono:</b> {form.telefono.trim()}
          <br />
          <b>Ubicación:</b> {form.ciudad.trim()}, {countryLabel(form.pais)}
          <br />
          <b>Dirección:</b> {form.direccionResidencia.trim() || 'No registrada'}
        </p>
        <div className="fb">
          <button className="btn" type="button" disabled={busy} onClick={() => setConfirmSaveOpen(false)}>
            Volver
          </button>
          <button className="add" type="button" disabled={busy} onClick={executeSave}>
            {busy ? 'Guardando…' : 'Confirmar cambios'}
          </button>
        </div>
      </div>
    </>
  );
}
