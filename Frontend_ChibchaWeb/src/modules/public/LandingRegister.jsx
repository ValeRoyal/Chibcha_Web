import { useState } from 'react';

export function LandingRegister({ busy, feedback, isFeedbackError, setLocalError, onRegister, onGoPanel }) {
  const [form, setForm] = useState({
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

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');
    const required = ['nombre', 'apellidos', 'identificacion', 'correo', 'pais', 'ciudad', 'telefono', 'contrasenia'];
    if (required.some((k) => !String(form[k] ?? '').trim())) {
      setLocalError('Completa todos los campos obligatorios.');
      return;
    }
    onRegister({
      ...form,
      nombre: form.nombre.trim(),
      apellidos: form.apellidos.trim(),
      identificacion: form.identificacion.trim(),
      correo: form.correo.trim(),
      pais: Number(form.pais),
      ciudad: form.ciudad.trim(),
      direccionResidencia: form.direccionResidencia.trim(),
      telefono: form.telefono.trim(),
    });
  };

  return (
    <section className="panel on">
      <div className="w">
        <form className="fm" onSubmit={handleSubmit}>
          <h2>Crear cuenta</h2>
          <p style={{ color: 'var(--muted)' }}>Regístrate para contratar servicios de ChibchaWEB.</p>
          <label htmlFor="rn">Nombre</label>
          <input
            id="rn"
            type="text"
            autoComplete="given-name"
            value={form.nombre}
            onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
          />
          <label htmlFor="ra">Apellidos</label>
          <input
            id="ra"
            type="text"
            autoComplete="family-name"
            value={form.apellidos}
            onChange={(e) => setForm((p) => ({ ...p, apellidos: e.target.value }))}
          />
          <label htmlFor="rid">Número de identificación</label>
          <input
            id="rid"
            type="text"
            value={form.identificacion}
            onChange={(e) => setForm((p) => ({ ...p, identificacion: e.target.value }))}
          />
          <label htmlFor="rc">Correo electrónico</label>
          <input
            id="rc"
            type="email"
            autoComplete="email"
            value={form.correo}
            onChange={(e) => setForm((p) => ({ ...p, correo: e.target.value }))}
          />
          <label htmlFor="rpais">País · código numérico</label>
          <input
            id="rpais"
            type="number"
            min="1"
            value={form.pais}
            onChange={(e) => setForm((p) => ({ ...p, pais: e.target.value }))}
          />
          <label htmlFor="rciu">Ciudad</label>
          <input
            id="rciu"
            type="text"
            autoComplete="address-level2"
            value={form.ciudad}
            onChange={(e) => setForm((p) => ({ ...p, ciudad: e.target.value }))}
          />
          <label htmlFor="rdir">Dirección de residencia · opcional</label>
          <input
            id="rdir"
            type="text"
            autoComplete="street-address"
            value={form.direccionResidencia}
            onChange={(e) => setForm((p) => ({ ...p, direccionResidencia: e.target.value }))}
          />
          <label htmlFor="rtel">Teléfono</label>
          <input
            id="rtel"
            type="tel"
            autoComplete="tel"
            value={form.telefono}
            onChange={(e) => setForm((p) => ({ ...p, telefono: e.target.value }))}
          />
          <label htmlFor="rpw">Contraseña</label>
          <input
            id="rpw"
            type="password"
            autoComplete="new-password"
            value={form.contrasenia}
            onChange={(e) => setForm((p) => ({ ...p, contrasenia: e.target.value }))}
          />
          <button className="btn" type="submit" disabled={busy}>
            {busy ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
          {feedback && (
            <div className={`ok on${isFeedbackError ? ' err' : ''}`} role={isFeedbackError ? 'alert' : 'status'}>
              {feedback}
            </div>
          )}
          <button className="lk" type="button" onClick={(e) => onGoPanel(e, 'login')}>
            ← Ya tengo cuenta
          </button>
        </form>
      </div>
    </section>
  );
}
