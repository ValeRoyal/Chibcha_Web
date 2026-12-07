import { useState } from 'react';

export function LandingRecover({ busy, feedback, isFeedbackError, setLocalError, onRecover, onGoPanel }) {
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');
    if (!email.trim()) {
      setLocalError('Escribe el correo registrado en tu cuenta.');
      return;
    }
    onRecover({ correo: email.trim() });
  };

  return (
    <section className="panel on">
      <div className="w">
        <form className="fm" onSubmit={handleSubmit}>
          <h2>Recuperar contraseña</h2>
          <p style={{ color: 'var(--muted)' }}>Ingresa el correo electrónico registrado en tu cuenta.</p>
          <label htmlFor="re">Correo electrónico</label>
          <input
            id="re"
            type="email"
            placeholder="tucorreo@ejemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button className="btn" type="submit" disabled={busy}>
            {busy ? 'Enviando…' : 'Enviar solicitud de recuperación'}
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
