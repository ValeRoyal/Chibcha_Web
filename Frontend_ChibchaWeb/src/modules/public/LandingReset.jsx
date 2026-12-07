import { useEffect, useState } from 'react';

export function LandingReset({ route, busy, feedback, isFeedbackError, setLocalError, onReset, onGoPanel }) {
  const [form, setForm] = useState({ token: '', nuevaContrasenia: '' });

  useEffect(() => {
    if (route === 'restablecer') {
      const hashQuery = window.location.hash.split('?')[1] || '';
      const queryToken =
        new URLSearchParams(window.location.search).get('token') ||
        new URLSearchParams(hashQuery).get('token') ||
        '';
      setForm((prev) => ({ ...prev, token: queryToken }));
    }
  }, [route]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');
    if (!form.token || !form.nuevaContrasenia) {
      setLocalError('Completa la nueva contraseña.');
      return;
    }
    onReset({ token: form.token, nuevaContrasenia: form.nuevaContrasenia });
  };

  return (
    <section className="panel on">
      <div className="w">
        <form className="fm" onSubmit={handleSubmit}>
          <h2>Crear nueva contraseña</h2>
          <p style={{ color: 'var(--muted)' }}>Elige una nueva contraseña para tu cuenta.</p>
          <label htmlFor="rnp">Nueva contraseña</label>
          <input
            id="rnp"
            type="password"
            autoComplete="new-password"
            value={form.nuevaContrasenia}
            onChange={(e) => setForm((p) => ({ ...p, nuevaContrasenia: e.target.value }))}
          />
          <button className="btn" type="submit" disabled={busy}>
            {busy ? 'Actualizando…' : 'Actualizar contraseña'}
          </button>
          {feedback && (
            <div className={`ok on${isFeedbackError ? ' err' : ''}`} role={isFeedbackError ? 'alert' : 'status'}>
              {feedback}
            </div>
          )}
          <button className="lk" type="button" onClick={(e) => onGoPanel(e, 'login')}>
            ← Volver a Iniciar sesión
          </button>
        </form>
      </div>
    </section>
  );
}
