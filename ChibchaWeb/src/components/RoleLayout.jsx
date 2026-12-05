import { useEffect, useState } from 'react';
import { ChibchaSunLogo, HamburgerIcon, SpiralWatermark } from './BrandIcons.jsx';
import { initialsOf } from '../api/client.js';

export function RoleLayout({
  user,
  roleTitle,
  userCode,
  navItems,
  activeNav,
  onNavigate,
  onLogout,
  mainBg = 'bg-a',
  sidebarWidth = 'normal',
  contextBar = null,
  toast = '',
  modal = null,
  onCloseModal,
  children,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const closeMenu = () => setMenuOpen(false);
    document.addEventListener('click', closeMenu);
    return () => document.removeEventListener('click', closeMenu);
  }, []);

  const displayName = `${user?.nombre || ''} ${user?.apellidos || ''}`.trim() || 'Usuario';
  const initials = initialsOf(user?.nombre, user?.apellidos);
  const uidLabel = userCode ? `${userCode} · ${displayName}` : displayName;

  return (
    <div className="role-app">
      <header className="top">
        <div className="brand">
          <ChibchaSunLogo />
          <span>ChibchaWeb</span>
        </div>
        <div className="user">
          <div className="uid">
            {roleTitle}
            <b>{uidLabel}</b>
          </div>
          <button
            className="av"
            type="button"
            aria-label="Menú de usuario"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
          >
            {initials}
          </button>
          <div className={`menu${menuOpen ? ' on' : ''}`}>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onNavigate('perfil');
              }}
            >
              Perfil
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onLogout();
              }}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      {contextBar}

      <div className="wrap">
        <nav
          className={`side${sidebarWidth === 'wide' ? ' side-wide' : sidebarWidth === 'narrow' ? ' side-narrow' : ''}${collapsed ? ' col' : ''}`}
          aria-label="Navegación"
        >
          <button
            className="tog"
            type="button"
            aria-label="Contraer barra lateral"
            onClick={() => setCollapsed((prev) => !prev)}
          >
            <HamburgerIcon />
          </button>
          <div style={{ height: 26 }} />
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`nav${activeNav === item.key ? ' act' : ''}`}
              title={item.label}
              onClick={() => {
                setMenuOpen(false);
                onNavigate(item.key);
              }}
            >
              {item.icon}
              <span className="lbl">{item.label}</span>
            </button>
          ))}
        </nav>

        <main className={mainBg}>
          <SpiralWatermark />
          {children}
        </main>
      </div>

      {modal && (
        <div
          className="modal on"
          onClick={(e) => {
            if (e.target === e.currentTarget && onCloseModal) onCloseModal();
          }}
        >
          <div className="mb">{modal}</div>
        </div>
      )}

      <div className={`toast${toast ? ' on' : ''}`}>{toast}</div>
    </div>
  );
}
