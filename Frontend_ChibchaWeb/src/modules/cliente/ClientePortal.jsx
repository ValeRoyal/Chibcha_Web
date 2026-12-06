import { useCallback, useEffect, useState } from 'react';
import { getJson } from '../../api/client.js';
import { ClienteInicio } from './ClienteInicio.jsx';
import { ClienteTarjetas } from './ClienteTarjetas.jsx';
import { ClienteTickets } from './ClienteTickets.jsx';
import { ClienteDominios } from './ClienteDominios.jsx';
import { ClienteHistorial } from './ClienteHistorial.jsx';
import { ClientePerfil } from './ClientePerfil.jsx';

export function ClientePortal({ user, onLogout }) {
  const [route, setRoute] = useState('inicio');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [summary, setSummary] = useState(null);
  const [accountMeta, setAccountMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [resumen, perfilMeta] = await Promise.all([
        getJson('/api/cliente/resumen'),
        getJson('/api/usuarios/perfil').catch(() => null),
      ]);
      setSummary(resumen);
      if (perfilMeta) setAccountMeta(perfilMeta);
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const closeMenu = () => setMenuOpen(false);
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('click', closeMenu);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', closeMenu);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const navigate = (nextRoute) => {
    setMenuOpen(false);
    if (nextRoute !== 'recibo') setSelectedReceipt(null);
    setRoute(nextRoute);
    window.scrollTo(0, 0);
  };

  const navHighlight =
    route === 'nuevo' || route === 'transfer'
      ? 'dominios'
      : route === 'recibo'
        ? 'historial'
        : route;

  return (
    <div className="cliente-app">
      <header className="top">
        <div className="lg">
          <img src="/assets/logo-top.png" alt="" />
          ChibchaWeb
        </div>
        <button
          className={`av${route === 'perfil' ? ' on' : ''}`}
          type="button"
          aria-label="Menú de perfil"
          aria-haspopup="true"
          aria-expanded={menuOpen ? 'true' : 'false'}
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((p) => !p);
          }}
        >
          <svg className="i" viewBox="0 0 24 24">
            <circle cx="12" cy="8.5" r="3.5" />
            <path d="M5 19.5c.8-3.3 3.6-5 7-5s6.2 1.7 7 5" />
          </svg>
        </button>
        <div className={`menu${menuOpen ? ' show' : ''}`} role="menu">
          <button role="menuitem" type="button" onClick={() => navigate('perfil')}>
            <svg className="i" viewBox="0 0 24 24">
              <circle cx="12" cy="8.5" r="3.5" />
              <path d="M5 19.5c.8-3.3 3.6-5 7-5s6.2 1.7 7 5" />
            </svg>
            Mi perfil
          </button>
          <hr />
          <button role="menuitem" type="button" onClick={onLogout}>
            <svg className="i" viewBox="0 0 24 24">
              <path d="M10 4.5H6a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h4M15 8l4 4-4 4M19 12H9.5" />
            </svg>
            Cerrar sesión
          </button>
        </div>
      </header>

      <div className="app">
        <aside className={sidebarOpen ? 'open' : ''} aria-label="Navegación principal">
          <button
            className="ib"
            type="button"
            aria-label={sidebarOpen ? 'Contraer barra lateral' : 'Expandir barra lateral'}
            aria-expanded={sidebarOpen ? 'true' : 'false'}
            onClick={() => setSidebarOpen((p) => !p)}
          >
            <svg className="i" viewBox="0 0 24 24">
              <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
              <path d="M9.5 4.5v15" />
            </svg>
          </button>

          <nav>
            <button
              className="nv"
              type="button"
              data-l="Inicio"
              aria-current={navHighlight === 'inicio' ? 'page' : undefined}
              onClick={() => navigate('inicio')}
            >
              <svg className="i" viewBox="0 0 24 24">
                <path d="M4 11l8-6.5 8 6.5v8a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" />
              </svg>
              <span className="t">Inicio</span>
            </button>

            <button
              className="nv"
              type="button"
              data-l="Mis tickets"
              aria-current={navHighlight === 'tickets' ? 'page' : undefined}
              onClick={() => navigate('tickets')}
            >
              <svg className="i" viewBox="0 0 24 24">
                <path d="M4 5.5h11a1 1 0 0 1 1 1V13a1 1 0 0 1-1 1H9l-3.5 3v-3H4a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1z" />
                <path d="M19 9.5h1a1 1 0 0 1 1 1v6.5h-1.5v2.5L16 17h-4" />
              </svg>
              <span className="t">Mis tickets</span>
            </button>

            <button
              className="nv"
              type="button"
              data-l="Servicios de dominio"
              aria-current={navHighlight === 'dominios' ? 'page' : undefined}
              onClick={() => navigate('dominios')}
            >
              <svg className="i" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="8.5" />
                <path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.3 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.3-3.5-8.5s1-6 3.5-8.5z" />
              </svg>
              <span className="t">Servicios de dominio</span>
            </button>

            <button
              className="nv"
              type="button"
              data-l="Mis tarjetas"
              aria-current={navHighlight === 'tarjetas' ? 'page' : undefined}
              onClick={() => navigate('tarjetas')}
            >
              <svg className="i" viewBox="0 0 24 24">
                <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
                <path d="M3 10h18M6.5 15h3" />
              </svg>
              <span className="t">Mis tarjetas</span>
            </button>

            <button
              className="nv"
              type="button"
              data-l="Historial de pagos"
              aria-current={navHighlight === 'historial' ? 'page' : undefined}
              onClick={() => navigate('historial')}
            >
              <svg className="i" viewBox="0 0 24 24">
                <path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z" />
                <path d="M9 8.5h6M9 12h6" />
              </svg>
              <span className="t">Historial de pagos</span>
            </button>
          </nav>

          <button className="nv" type="button" data-l="Cerrar sesión" onClick={onLogout}>
            <svg className="i" viewBox="0 0 24 24">
              <path d="M10 4.5H6a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h4M15 8l4 4-4 4M19 12H9.5" />
            </svg>
            <span className="t">Cerrar sesión</span>
          </button>
        </aside>

        <div className="main" data-v={route}>
          {route === 'inicio' && (
            <ClienteInicio nombre={summary?.perfil?.nombre || user?.nombre} onNavigate={navigate} />
          )}
          {route === 'tarjetas' && (
            <ClienteTarjetas
              cards={summary?.tarjetas || []}
              loading={loading}
              onRefresh={refresh}
              onToast={showToast}
            />
          )}
          {route === 'tickets' && (
            <ClienteTickets
              tickets={summary?.tickets || []}
              loading={loading}
              onRefresh={refresh}
              onToast={showToast}
            />
          )}
          {(route === 'dominios' || route === 'nuevo' || route === 'transfer') && (
            <ClienteDominios
              route={route}
              profile={summary?.perfil || accountMeta || user}
              cards={summary?.tarjetas || []}
              solicitudes={summary?.solicitudes || []}
              onNavigate={navigate}
              onRefresh={refresh}
              onToast={showToast}
            />
          )}
          {(route === 'historial' || route === 'recibo') && (
            <ClienteHistorial
              receipts={summary?.recibos || []}
              profile={summary?.perfil || accountMeta || user}
              selectedReceipt={selectedReceipt}
              loading={loading}
              onSelectReceipt={(r) => {
                setSelectedReceipt(r);
                setRoute('recibo');
                window.scrollTo(0, 0);
              }}
              onBackToHistory={() => navigate('historial')}
            />
          )}
          {route === 'perfil' && (
            <ClientePerfil
              profile={summary?.perfil || accountMeta || user}
              accountMeta={accountMeta}
              onSaved={async (updated) => {
                setAccountMeta(updated);
                await refresh();
              }}
              onToast={showToast}
            />
          )}
        </div>
      </div>

      <div className={`toast${toast ? ' show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}
