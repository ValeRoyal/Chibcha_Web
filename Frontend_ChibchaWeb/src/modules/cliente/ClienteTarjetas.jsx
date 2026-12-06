import { useEffect, useState } from 'react';
import { postJson } from '../../api/client.js';

const BRAND_NAMES = {
  visa: 'VISA',
  mc: 'Mastercard',
  dc: 'Diners Club',
};

const CARD_LEN = { visa: 16, mc: 16, dc: 14 };

function detectBrand(digits) {
  if (/^4/.test(digits)) return 'visa';
  if (/^(5[1-5]|2(2[2-9][1-9]|2[3-9]\d|[3-6]\d\d|7[01]\d|720))/.test(digits)) return 'mc';
  if (/^(30[0-5]|36|38|39)/.test(digits)) return 'dc';
  return '';
}

function luhnCheck(digits) {
  let sum = 0;
  let dbl = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let k = Number(digits[i]);
    if (dbl) {
      k *= 2;
      if (k > 9) k -= 9;
    }
    sum += k;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

function cardClassFromFranquicia(franquicia) {
  const f = (franquicia || '').toLowerCase();
  if (f.includes('visa')) return 'visa';
  if (f.includes('master')) return 'mc';
  return 'dc';
}

function brandLabelFromFranquicia(franquicia) {
  const cls = cardClassFromFranquicia(franquicia);
  return BRAND_NAMES[cls] || franquicia || 'Tarjeta';
}

function formatMaskedCard(masked) {
  const last4 = String(masked || '').replace(/\D/g, '').slice(-4) || '0000';
  return `•••• •••• •••• ${last4}`;
}

function formatExpiry(raw) {
  if (!raw) return '—';
  if (/^\d{4}-\d{2}$/.test(raw)) {
    const [yyyy, mm] = raw.split('-');
    return `${mm}/${yyyy.slice(-2)}`;
  }
  return raw;
}

export function ClienteTarjetas({ cards, loading, onRefresh, onToast }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [bannerError, setBannerError] = useState('');
  const [form, setForm] = useState({ cn: '', ch: '', ce: '', cv: '' });
  const [errors, setErrors] = useState({});

  const digits = form.cn.replace(/\D/g, '');
  const brand = detectBrand(digits);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && drawerOpen && !busy) setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen, busy]);

  const openDrawer = () => {
    setForm({ cn: '', ch: '', ce: '', cv: '' });
    setErrors({});
    setBannerError('');
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    if (busy) return;
    setDrawerOpen(false);
  };

  const handleNumberChange = (value) => {
    const n = value.replace(/\D/g, '').slice(0, 19);
    const formatted = n.replace(/(.{4})/g, '$1 ').trim();
    setForm((p) => ({ ...p, cn: formatted }));
  };

  const handleExpiryChange = (value) => {
    let v = value.replace(/\D/g, '').slice(0, 4);
    if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`;
    setForm((p) => ({ ...p, ce: v }));
  };

  const validate = () => {
    const next = {};
    const n = form.cn.replace(/\D/g, '');
    const b = detectBrand(n);
    if (!n) next.cn = 'Ingresa el número de tarjeta.';
    else if (!b) next.cn = 'Solo aceptamos Visa, Mastercard y Diners.';
    else if (n.length !== CARD_LEN[b] || !luhnCheck(n)) {
      next.cn = 'El número de tarjeta no es válido. Revísalo e inténtalo de nuevo.';
    }

    if (!form.ch.trim()) next.ch = 'Ingresa el nombre del titular.';
    else if (/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]/.test(form.ch)) next.ch = 'Usa solo letras en el nombre.';

    const expMatch = form.ce.match(/^(\d\d)\/(\d\d)$/);
    if (!expMatch || Number(expMatch[1]) < 1 || Number(expMatch[1]) > 12) {
      next.ce = 'Usa el formato MM/AA, por ejemplo 08/28.';
    } else {
      const now = new Date();
      const yr = 2000 + Number(expMatch[2]);
      if (yr < now.getFullYear() || (yr === now.getFullYear() && Number(expMatch[1]) < now.getMonth() + 1)) {
        next.ce = 'La tarjeta está vencida.';
      }
    }

    if (!/^\d{3}$/.test(form.cv)) {
      next.cv = 'Ingresa los 3 dígitos del código de seguridad.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy || !validate()) return;
    setBusy(true);
    setBannerError('');
    try {
      await postJson('/api/cliente/tarjetas', {
        numero: form.cn.replace(/\D/g, ''),
        titular: form.ch.trim(),
        vencimiento: form.ce.trim(),
        codigoSeguridad: form.cv.trim(),
      });
      await onRefresh();
      setDrawerOpen(false);
      onToast('Tarjeta agregada.');
    } catch (err) {
      setBannerError(
        err.message ||
          'No pudimos registrar la tarjeta y no se realizó ningún cambio. Vuelve a ingresar el número y el código de seguridad e inténtalo de nuevo.',
      );
      setForm((p) => ({ ...p, cn: '', cv: '' }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <section id="v3">
        <div className="band">
          <div className="hd">
            <div>
              <h1>Mis tarjetas</h1>
              <p className="sub">Consulta tus métodos de pago registrados y agrega nuevas tarjetas a tu cuenta.</p>
            </div>
            <button className="add" type="button" onClick={openDrawer}>
              <svg className="i" viewBox="0 0 24 24">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Agregar tarjeta
            </button>
          </div>
        </div>

        <div className="body">
          {loading ? (
            <div className="ph">Cargando tus tarjetas…</div>
          ) : !cards.length ? (
            <div className="empty">
              <img src="/assets/drd-2.png" alt="" />
              <h2>Aún no tienes tarjetas registradas</h2>
              <p>Agrega un método de pago para tenerlo disponible en tu cuenta.</p>
              <button className="add" type="button" onClick={openDrawer}>
                Agregar tarjeta
              </button>
            </div>
          ) : (
            <div className={`cl${cards.length > 2 ? ' many' : ''}`}>
              {cards.map((card) => {
                const cls = cardClassFromFranquicia(card.franquicia);
                const brandName = brandLabelFromFranquicia(card.franquicia);
                const masked = formatMaskedCard(card.numeroEnmascarado);
                return (
                  <article
                    key={card.id}
                    className={`pc ${cls}`}
                    aria-label={`${brandName} terminada en ${masked.slice(-4)}`}
                  >
                    <div className="r">
                      <span className="br">{brandName}</span>
                      <span className="ok">
                        <svg className="i" viewBox="0 0 24 24" style={{ width: 14, height: 14 }}>
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                        Registrada
                      </span>
                    </div>
                    <div className="num">{masked}</div>
                    <div className="meta">
                      <span>{(card.titular || 'TITULAR').toUpperCase()}</span>
                      <span>Vence {formatExpiry(card.fechaVencimiento)}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <div className={`scrim${drawerOpen ? ' show' : ''}`} onClick={closeDrawer} />
      <div
        className={`dr${drawerOpen ? ' show' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dt-card"
      >
        <form onSubmit={handleSubmit} noValidate>
          <div>
            <h2 id="dt-card">Agregar tarjeta</h2>
            <p className="n">Aceptamos Visa, Mastercard y Diners.</p>
          </div>
          {bannerError && (
            <div className="bn show" role="alert">
              {bannerError}
            </div>
          )}
          <div className="f">
            <label htmlFor="cn">Número de tarjeta</label>
            <input
              id="cn"
              inputMode="numeric"
              autoComplete="off"
              placeholder="0000 0000 0000 0000"
              maxLength={23}
              value={form.cn}
              aria-invalid={errors.cn ? 'true' : 'false'}
              onChange={(e) => handleNumberChange(e.target.value)}
            />
            <div className="h">Franquicia: {brand ? BRAND_NAMES[brand] : 'sin identificar'}</div>
            {errors.cn && <div className="e">{errors.cn}</div>}
          </div>
          <div className="f">
            <label htmlFor="ch">Nombre del titular</label>
            <input
              id="ch"
              autoComplete="off"
              placeholder="Como aparece en la tarjeta"
              value={form.ch}
              aria-invalid={errors.ch ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, ch: e.target.value }))}
            />
            {errors.ch && <div className="e">{errors.ch}</div>}
          </div>
          <div className="two">
            <div className="f">
              <label htmlFor="ce">Vencimiento</label>
              <input
                id="ce"
                inputMode="numeric"
                autoComplete="off"
                placeholder="MM/AA"
                maxLength={5}
                value={form.ce}
                aria-invalid={errors.ce ? 'true' : 'false'}
                onChange={(e) => handleExpiryChange(e.target.value)}
              />
              {errors.ce && <div className="e">{errors.ce}</div>}
            </div>
            <div className="f">
              <label htmlFor="cv">Código de seguridad</label>
              <input
                id="cv"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                placeholder="3 dígitos"
                maxLength={3}
                value={form.cv}
                aria-invalid={errors.cv ? 'true' : 'false'}
                onChange={(e) => setForm((p) => ({ ...p, cv: e.target.value.replace(/\D/g, '') }))}
              />
              {errors.cv && <div className="e">{errors.cv}</div>}
            </div>
          </div>
          <div className="fb">
            <button type="button" className="btn" onClick={closeDrawer}>
              Cancelar
            </button>
            <button type="submit" className={`add${busy ? ' busy' : ''}`} disabled={busy}>
              <span className="sp" />
              <span>{busy ? 'Registrando…' : 'Registrar tarjeta'}</span>
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
