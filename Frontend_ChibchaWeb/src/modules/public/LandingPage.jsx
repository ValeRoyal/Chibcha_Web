import { useEffect, useState } from 'react';
import { LandingHeader } from './LandingHeader.jsx';
import { LandingHome } from './LandingHome.jsx';
import { LandingLogin } from './LandingLogin.jsx';
import { LandingRegister } from './LandingRegister.jsx';
import { LandingRecover } from './LandingRecover.jsx';
import { LandingReset } from './LandingReset.jsx';
import { LandingFooter } from './LandingFooter.jsx';

export function LandingPage({
  route,
  user,
  busy,
  message,
  error,
  onNavigate,
  onLogin,
  onRegister,
  onRecover,
  onReset,
}) {
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    setLocalError('');
  }, [route]);

  const isAuthPanel = ['login', 'recuperar', 'registro', 'restablecer'].includes(route);
  const activeFeedback = localError || error || message;
  const isFeedbackError = Boolean(localError || error);

  const goSection = (e, id) => {
    e.preventDefault();
    if (isAuthPanel) {
      onNavigate('inicio');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const goPanel = (e, target) => {
    e.preventDefault();
    onNavigate(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="landing-app">
      <LandingHeader user={user} onGoSection={goSection} onGoPanel={goPanel} />

      {!isAuthPanel && <LandingHome user={user} onGoSection={goSection} onGoPanel={goPanel} />}

      {route === 'login' && (
        <LandingLogin
          busy={busy}
          feedback={activeFeedback}
          isFeedbackError={isFeedbackError}
          setLocalError={setLocalError}
          onLogin={onLogin}
          onGoPanel={goPanel}
        />
      )}

      {route === 'recuperar' && (
        <LandingRecover
          busy={busy}
          feedback={activeFeedback}
          isFeedbackError={isFeedbackError}
          setLocalError={setLocalError}
          onRecover={onRecover}
          onGoPanel={goPanel}
        />
      )}

      {route === 'restablecer' && (
        <LandingReset
          route={route}
          busy={busy}
          feedback={activeFeedback}
          isFeedbackError={isFeedbackError}
          setLocalError={setLocalError}
          onReset={onReset}
          onGoPanel={goPanel}
        />
      )}

      {route === 'registro' && (
        <LandingRegister
          busy={busy}
          feedback={activeFeedback}
          isFeedbackError={isFeedbackError}
          setLocalError={setLocalError}
          onRegister={onRegister}
          onGoPanel={goPanel}
        />
      )}

      <LandingFooter onGoSection={goSection} onGoPanel={goPanel} />
    </div>
  );
}
