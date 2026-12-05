import { useEffect, useState } from 'react';
import { getJson, postJson, ROLE_LABELS } from './api/client.js';
import { LandingPage } from './modules/public/LandingPage.jsx';
import { ClientePortal } from './modules/cliente/ClientePortal.jsx';
import { DistribuidorPortal } from './modules/distribuidor/DistribuidorPortal.jsx';
import { AnalistaDominiosPortal } from './modules/analistaDominios/AnalistaDominiosPortal.jsx';
import { AnalistaDistribuidoresPortal } from './modules/analistaDistribuidores/AnalistaDistribuidoresPortal.jsx';
import { SoporteTecnicoPortal } from './modules/soporte/SoporteTecnicoPortal.jsx';
import { AdminUsuariosPortal } from './modules/admin/AdminUsuariosPortal.jsx';

function currentRoute() {
  const params = new URLSearchParams(window.location.search);
  if (window.location.pathname === '/recuperar' && params.has('token')) {
    return 'restablecer';
  }
  const hash = window.location.hash.slice(1);
  return hash.split('?')[0] || 'inicio';
}

function go(route) {
  if (window.location.pathname !== '/') {
    window.history.pushState({}, '', '/');
  }
  window.location.hash = route;
}

function RoleRouter({ user, onLogout }) {
  switch (user.rol) {
    case 'CLIENTE':
      return <ClientePortal user={user} onLogout={onLogout} />;
    case 'DISTRIBUIDOR':
      return <DistribuidorPortal user={user} onLogout={onLogout} />;
    case 'ANALISTA_DE_DOMINIOS':
      return <AnalistaDominiosPortal user={user} onLogout={onLogout} />;
    case 'ANALISTA_DE_DISTRIBUIDORES':
      return <AnalistaDistribuidoresPortal user={user} onLogout={onLogout} />;
    case 'SOPORTE_TECNICO':
      return <SoporteTecnicoPortal user={user} onLogout={onLogout} />;
    case 'ADMINISTRADOR_DE_USUARIOS':
      return <AdminUsuariosPortal user={user} onLogout={onLogout} />;
    default:
      return (
        <div className="landing-app">
          <section className="panel on">
            <div className="w">
              <div className="fm">
                <h2>Bienvenida/o, {user.nombre}</h2>
                <p style={{ color: 'var(--muted)' }}>
                  Tu cuenta tiene el rol <strong>{ROLE_LABELS[user.rol] || user.rol}</strong>.
                </p>
                <button className="btn" type="button" onClick={onLogout}>
                  Cerrar sesión
                </button>
              </div>
            </div>
          </section>
        </div>
      );
  }
}

export default function App() {
  const [route, setRoute] = useState(currentRoute);
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const syncRoute = () => {
      setRoute(currentRoute());
      setError('');
      const queued = sessionStorage.getItem('chibcha-auth-message');
      setMessage(queued || '');
      sessionStorage.removeItem('chibcha-auth-message');
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    getJson('/api/auth/me').then((me) => setUser(me)).catch(() => {});
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const invoke = async (action) => {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      return await action();
    } catch (err) {
      setError(err.message || 'No fue posible completar la solicitud.');
      return null;
    } finally {
      setBusy(false);
    }
  };

  const login = (form) =>
    invoke(async () => {
      const account = await postJson('/api/auth/login', form);
      setUser(account);
      setMessage('');
      go(`panel/${account.rol.toLowerCase()}`);
    });

  const register = (form) =>
    invoke(async () => {
      await postJson('/api/auth/registro', form);
      sessionStorage.setItem(
        'chibcha-auth-message',
        'Tu cuenta de cliente fue creada. Ya puedes iniciar sesión.',
      );
      go('login');
    });

  const recover = (body) =>
    invoke(async () => {
      const res = await postJson('/api/auth/recuperacion', body);
      setMessage(res?.mensaje || 'La solicitud fue recibida.');
    });

  const reset = (body) =>
    invoke(async () => {
      const res = await postJson('/api/auth/restablecimiento', body);
      setMessage(res?.mensaje || 'La contraseña fue actualizada.');
    });

  const logout = () =>
    invoke(async () => {
      await postJson('/api/auth/logout', {});
      setUser(null);
      go('inicio');
    });

  if (route.startsWith('panel') && user) {
    return <RoleRouter user={user} onLogout={logout} />;
  }

  return (
    <LandingPage
      route={route}
      user={user}
      busy={busy}
      message={message}
      error={error}
      onNavigate={go}
      onLogin={login}
      onRegister={register}
      onRecover={recover}
      onReset={reset}
    />
  );
}
