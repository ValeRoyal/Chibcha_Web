import { useState } from 'react';

export function LandingLogin({ busy, feedback, isFeedbackError, setLocalError, onLogin, onGoPanel }) {
  const [form, setForm] = useState({ correo: '', contrasenia: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');
    if (!form.correo.trim() || !form.contrasenia) {
      setLocalError('Completa el correo y la contraseña.');
      return;
    }
    onLogin({ correo: form.correo.trim(), contrasenia: form.contrasenia });
  };

  return (
    <section className="panel on">
      <div className="w">
        <form className="fm" onSubmit={handleSubmit}>
          <h2>Iniciar sesión</h2>
          <p style={{ color: 'var(--muted)' }}>Accede a tu cuenta de ChibchaWEB.</p>
          <label htmlFor="le">Correo electrónico</label>
          <input
            id="le"
            type="email"
            autoComplete="email"
            placeholder="tucorreo@ejemplo.com"
            value={form.correo}
            onChange={(e) => setForm((p) => ({ ...p, correo: e.target.value }))}
          />
          <label htmlFor="lp">Contraseña</label>
          <input
            id="lp"
            type="password"
            autoComplete="current-password"
            value={form.contrasenia}
            onChange={(e) => setForm((p) => ({ ...p, contrasenia: e.target.value }))}
          />
          <button className="btn" type="submit" disabled={busy}>
            {busy ? 'Procesando…' : 'Iniciar sesión'}
          </button>
          {feedback && (
            <div className={`ok on${isFeedbackError ? ' err' : ''}`} role={isFeedbackError ? 'alert' : 'status'}>
              {feedback}
            </div>
          )}
          <button className="lk" type="button" onClick={(e) => onGoPanel(e, 'recuperar')}>
            ¿Olvidaste tu contraseña?
          </button>
          <button className="lk" type="button" onClick={(e) => onGoPanel(e, 'registro')}>
            ¿No tienes cuenta? Regístrate
          </button>
          <button
            className="lk"
            type="button"
            style={{ color: 'var(--muted)' }}
            onClick={(e) => onGoPanel(e, 'inicio')}
          >
            ← Volver al inicio
          </button>
        </form>
      </div>
    </section>
  );
}
