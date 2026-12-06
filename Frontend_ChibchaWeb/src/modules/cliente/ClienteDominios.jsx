import { useEffect, useState } from 'react';
import {
  ESTADO_SOLICITUD_LABELS,
  formatShortDate,
  getJson,
  postJson,
  shortCode,
} from '../../api/client.js';

const DOM_REGEX = /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;
const NAME_REGEX = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]{2,}$/;

const normalizeDomain = (v) =>
  v
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '');

const REQ_STATUS_CLASS = {
  ACEPTADA: 's-re',
  RECHAZADA: 's-ab',
  EN_PROCESO: 's-pr',
};

const PLAN_MAP = {
  'Chibcha-Plata': 'PLATA',
  'Chibcha-Oro': 'ORO',
  'Chibcha-Platino': 'PLATINO',
};

const SO_MAP = {
  Linux: 'UNIX',
  Windows: 'WINDOWS',
};

const PAY_MAP = {
  Mensual: 'MENSUAL',
  Trimestral: 'TRIMESTRAL',
  Semestral: 'SEMESTRAL',
  Anual: 'ANUAL',
};

function DomainRequestForm({
  isNew,
  initialDomain,
  profile,
  cards,
  onCancel,
  onSuccess,
  onGoCards,
}) {
  const [form, setForm] = useState({
    nom: profile?.nombre || '',
    ape: profile?.apellidos || '',
    tid: 'Cédula de ciudadanía',
    nid: profile?.identificacion || '',
    mail: profile?.correo || '',
    tel: profile?.telefono || '',
    ciu: profile?.ciudad || '',
    dir: profile?.direccionResidencia || '',
    dom: isNew ? initialDomain || '' : '',
    plan: '',
    so: '',
    pay: '',
    card: '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      nom: prev.nom || profile?.nombre || '',
      ape: prev.ape || profile?.apellidos || '',
      nid: prev.nid || profile?.identificacion || '',
      mail: prev.mail || profile?.correo || '',
      tel: prev.tel || profile?.telefono || '',
      ciu: prev.ciu || profile?.ciudad || '',
      dir: prev.dir || profile?.direccionResidencia || '',
      dom: isNew ? initialDomain || '' : prev.dom,
    }));
  }, [isNew, initialDomain, profile]);

  const validate = () => {
    const next = {};
    if (!NAME_REGEX.test(form.nom.trim())) next.nom = 'Ingresa tu nombre.';
    if (!NAME_REGEX.test(form.ape.trim())) next.ape = 'Ingresa tus apellidos.';
    if (!form.tid) next.tid = 'Selecciona el tipo de identificación.';
    if (!/^[A-Za-z0-9-]{4,20}$/.test(form.nid.trim())) {
      next.nid = 'Ingresa un número válido (4 a 20 caracteres, sin espacios).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.mail.trim())) {
      next.mail = 'Ingresa un correo electrónico válido.';
    }
    if (!/^\+?\d{7,15}$/.test(form.tel.replace(/[\s-]/g, ''))) {
      next.tel = 'Ingresa un teléfono válido (7 a 15 dígitos).';
    }
    if (!NAME_REGEX.test(form.ciu.trim())) next.ciu = 'Ingresa tu ciudad.';
    if (!isNew && !DOM_REGEX.test(normalizeDomain(form.dom))) {
      next.dom = 'Ingresa un dominio válido, por ejemplo midominio.com.';
    }
    if (!form.plan) next.plan = 'Selecciona un plan de hosting.';
    if (!form.so) next.so = 'Selecciona un sistema operativo.';
    if (!form.pay) next.pay = 'Selecciona una modalidad de pago.';
    if (!cards.length) {
      next.card = 'Registra una tarjeta en «Mis tarjetas» para continuar.';
    } else if (form.card === '') {
      next.card = 'Selecciona la tarjeta con la que pagarás.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (busy || !validate()) return;
    setConfirmOpen(true);
  };

  const executeSubmit = async () => {
    if (busy) return;
    setConfirmOpen(false);
    setBusy(true);
    setApiError('');
    try {
      await postJson('/api/cliente/solicitudes', {
        nombreDominio: isNew ? initialDomain : normalizeDomain(form.dom),
        tipo: isNew ? 'REGISTRO' : 'TRANSFERENCIA',
        planHosting: PLAN_MAP[form.plan],
        plataforma: SO_MAP[form.so],
        periodicidad: PAY_MAP[form.pay],
        idTarjeta: form.card,
      });
      await onSuccess();
      setSubmitted(true);
      window.scrollTo(0, 0);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (submitted) {
    return (
      <div className="okp">
        <h2>Envío exitoso</h2>
        <p>
          Tu solicitud quedó registrada y está sujeta a revisión. Puedes consultar su estado en «Mis solicitudes de
          dominio».
        </p>
        <button className="add" type="button" onClick={onCancel}>
          Volver a Servicios de dominio
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="n" style={{ margin: '0 0 16px' }}>
        <span className="rk" style={{ margin: 0 }}>
          *
        </span>{' '}
        Campo obligatorio
      </p>
      {apiError && (
        <div className="bn show" role="alert" style={{ marginBottom: 18 }}>
          {apiError}
        </div>
      )}

      <fieldset className="fs">
        <legend>Datos del solicitante</legend>
        <p className="n" style={{ margin: '0 0 14px' }}>
          Estos campos se completan automáticamente con la información existente en tu perfil. Puedes revisarlos antes
          de confirmar.
        </p>
        <div className="g2">
          <div className="f">
            <label htmlFor="f-nom">
              Nombre<span className="rk">*</span>
            </label>
            <input
              id="f-nom"
              placeholder="Tu nombre"
              value={form.nom}
              aria-invalid={errors.nom ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, nom: e.target.value }))}
            />
            {errors.nom && <div className="e">{errors.nom}</div>}
          </div>

          <div className="f">
            <label htmlFor="f-ape">
              Apellidos<span className="rk">*</span>
            </label>
            <input
              id="f-ape"
              placeholder="Tus apellidos"
              value={form.ape}
              aria-invalid={errors.ape ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, ape: e.target.value }))}
            />
            {errors.ape && <div className="e">{errors.ape}</div>}
          </div>

          <div className="f">
            <label htmlFor="f-tid">
              Tipo de identificación<span className="rk">*</span>
            </label>
            <select
              id="f-tid"
              value={form.tid}
              aria-invalid={errors.tid ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, tid: e.target.value }))}
            >
              <option value="">Selecciona una opción</option>
              <option>Cédula de ciudadanía</option>
              <option>Cédula de extranjería</option>
              <option>NIT</option>
              <option>Pasaporte</option>
            </select>
            {errors.tid && <div className="e">{errors.tid}</div>}
          </div>

          <div className="f">
            <label htmlFor="f-nid">
              Número de identificación<span className="rk">*</span>
            </label>
            <input
              id="f-nid"
              placeholder="Sin puntos ni espacios"
              value={form.nid}
              aria-invalid={errors.nid ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, nid: e.target.value }))}
            />
            {errors.nid && <div className="e">{errors.nid}</div>}
          </div>

          <div className="f">
            <label htmlFor="f-mail">
              Correo electrónico<span className="rk">*</span>
            </label>
            <input
              id="f-mail"
              type="email"
              placeholder="nombre@correo.com"
              value={form.mail}
              aria-invalid={errors.mail ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, mail: e.target.value }))}
            />
            {errors.mail && <div className="e">{errors.mail}</div>}
          </div>

          <div className="f">
            <label htmlFor="f-tel">
              Teléfono de contacto<span className="rk">*</span>
            </label>
            <input
              id="f-tel"
              inputMode="tel"
              placeholder="Ej. 3001234567"
              value={form.tel}
              aria-invalid={errors.tel ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, tel: e.target.value }))}
            />
            {errors.tel && <div className="e">{errors.tel}</div>}
          </div>

          <div className="f">
            <label htmlFor="f-ciu">
              Ciudad<span className="rk">*</span>
            </label>
            <input
              id="f-ciu"
              placeholder="Ciudad de residencia"
              value={form.ciu}
              aria-invalid={errors.ciu ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, ciu: e.target.value }))}
            />
            {errors.ciu && <div className="e">{errors.ciu}</div>}
          </div>

          <div className="f">
            <label htmlFor="f-dir">Dirección</label>
            <input
              id="f-dir"
              placeholder="Calle, número, barrio"
              value={form.dir}
              onChange={(e) => setForm((p) => ({ ...p, dir: e.target.value }))}
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="fs">
        <legend>Dominio y servicio de hosting</legend>
        <div className="g2">
          <div className="w2">
            <div className="f">
              <label htmlFor="f-dom">
                {isNew ? 'Nombre del dominio' : 'Nombre del dominio que quieres transferir'}
                <span className="rk">*</span>
              </label>
              <input
                id="f-dom"
                placeholder={isNew ? '' : 'midominio.com'}
                readOnly={isNew}
                value={form.dom}
                aria-invalid={errors.dom ? 'true' : 'false'}
                onChange={(e) => setForm((p) => ({ ...p, dom: e.target.value }))}
              />
              {isNew && (
                <div className="h">Es el dominio que consultaste; no se puede modificar aquí.</div>
              )}
              {errors.dom && <div className="e">{errors.dom}</div>}
            </div>
          </div>

          <div className="f">
            <label htmlFor="f-plan">
              Plan de hosting<span className="rk">*</span>
            </label>
            <select
              id="f-plan"
              value={form.plan}
              aria-invalid={errors.plan ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, plan: e.target.value }))}
            >
              <option value="">Selecciona un plan</option>
              <option>Chibcha-Plata</option>
              <option>Chibcha-Oro</option>
              <option>Chibcha-Platino</option>
            </select>
            {errors.plan && <div className="e">{errors.plan}</div>}
          </div>

          <div className="f">
            <label htmlFor="f-so">
              Sistema operativo<span className="rk">*</span>
            </label>
            <select
              id="f-so"
              value={form.so}
              aria-invalid={errors.so ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, so: e.target.value }))}
            >
              <option value="">Selecciona una opción</option>
              <option>Linux</option>
              <option>Windows</option>
            </select>
            {errors.so && <div className="e">{errors.so}</div>}
          </div>

          <div className="f">
            <label htmlFor="f-pay">
              Modalidad de pago<span className="rk">*</span>
            </label>
            <select
              id="f-pay"
              value={form.pay}
              aria-invalid={errors.pay ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, pay: e.target.value }))}
            >
              <option value="">Selecciona una modalidad</option>
              <option>Mensual</option>
              <option>Trimestral</option>
              <option>Semestral</option>
              <option>Anual</option>
            </select>
            {errors.pay && <div className="e">{errors.pay}</div>}
          </div>

          <div className="f">
            <label htmlFor="f-card">
              Tarjeta de pago<span className="rk">*</span>
            </label>
            <select
              id="f-card"
              disabled={!cards.length}
              value={form.card}
              aria-invalid={errors.card ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, card: e.target.value }))}
            >
              {cards.length ? (
                <>
                  <option value="">Selecciona una tarjeta registrada</option>
                  {cards.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.franquicia} {c.numeroEnmascarado} · vence {c.fechaVencimiento}
                    </option>
                  ))}
                </>
              ) : (
                <option value="">Sin tarjetas registradas</option>
              )}
            </select>
            {!cards.length && (
              <div className="nc">
                No tienes tarjetas registradas.{' '}
                <button className="lk" type="button" onClick={onGoCards}>
                  Ir a Mis tarjetas
                </button>
              </div>
            )}
            {errors.card && <div className="e">{errors.card}</div>}
          </div>
        </div>
      </fieldset>

      <div className="fb">
        <button type="button" className="btn" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className={`add${busy ? ' busy' : ''}`} disabled={busy}>
          <span className="sp" />
          <span>{busy ? 'Enviando…' : 'Enviar solicitud'}</span>
        </button>
      </div>

      <div className={`scrim${confirmOpen ? ' show' : ''}`} onClick={() => !busy && setConfirmOpen(false)} />
      <div
        className={`dlg${confirmOpen ? ' show' : ''}`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dlg-confirm-dom"
      >
        <h2 id="dlg-confirm-dom">Confirmar solicitud de dominio</h2>
        <p style={{ margin: '0 0 18px', fontSize: '14.5px', lineHeight: 1.55 }}>
          <b>Dominio:</b> {isNew ? initialDomain : normalizeDomain(form.dom)}
          <br />
          <b>Tipo:</b> {isNew ? 'Registro de dominio nuevo' : 'Transferencia de dominio'}
          <br />
          <b>Plan / SO:</b> {form.plan} · {form.so}
          <br />
          <b>Modalidad de pago:</b> {form.pay}
          <br />
          <b>Tarjeta asociada:</b>{' '}
          {(() => {
            const cardObj = cards.find((c) => String(c.id) === String(form.card));
            return cardObj ? `${cardObj.franquicia} ${cardObj.numeroEnmascarado}` : 'Seleccionada';
          })()}
        </p>
        <div className="fb">
          <button className="btn" type="button" disabled={busy} onClick={() => setConfirmOpen(false)}>
            Volver
          </button>
          <button className="add" type="button" disabled={busy} onClick={executeSubmit}>
            {busy ? 'Enviando…' : 'Confirmar envío'}
          </button>
        </div>
      </div>
    </form>
  );
}

export function ClienteDominios({
  route,
  profile,
  cards,
  solicitudes,
  onNavigate,
  onRefresh,
  onToast,
}) {
  const [query, setQuery] = useState('');
  const [queryError, setQueryError] = useState('');
  const [searching, setSearching] = useState(false);
  const [availability, setAvailability] = useState(null);
  const [expanded, setExpanded] = useState(false);

  const checkAvailability = async (e) => {
    e.preventDefault();
    if (searching) return;
    const d = normalizeDomain(query);
    setAvailability(null);
    if (!DOM_REGEX.test(d)) {
      setQueryError(
        d
          ? 'El formato no es válido. Usa un nombre como miempresa.com.'
          : 'Ingresa el nombre de dominio que quieres consultar.',
      );
      return;
    }
    setQueryError('');
    setSearching(true);
    try {
      const res = await getJson(`/api/cliente/dominios/disponibilidad?nombre=${encodeURIComponent(d)}`);
      setAvailability({ domain: d, disponible: Boolean(res?.disponible) });
    } catch (err) {
      setQueryError(err.message);
    } finally {
      setSearching(false);
    }
  };

  if (route === 'nuevo') {
    return (
      <section id="v6">
        <div className="band">
          <button className="bk" type="button" onClick={() => onNavigate('dominios')}>
            ← Volver a Servicios de dominio
          </button>
          <h1>Petición de Nuevo Dominio</h1>
          <p className="sub">Completa los datos para solicitar el registro de tu dominio.</p>
        </div>
        <div className="body">
          <div className="fw">
            <DomainRequestForm
              isNew
              initialDomain={availability?.domain || ''}
              profile={profile}
              cards={cards}
              onCancel={() => onNavigate('dominios')}
              onGoCards={() => onNavigate('tarjetas')}
              onSuccess={async () => {
                await onRefresh();
                setAvailability(null);
                setExpanded(true);
              }}
            />
          </div>
        </div>
      </section>
    );
  }

  if (route === 'transfer') {
    return (
      <section id="v7">
        <div className="band">
          <button className="bk" type="button" onClick={() => onNavigate('dominios')}>
            ← Volver a Servicios de dominio
          </button>
          <h1>Petición de Transferencia de Dominio</h1>
          <p className="sub">Completa los datos para solicitar la transferencia de tu dominio a ChibchaWeb.</p>
        </div>
        <div className="body">
          <div className="fw">
            <DomainRequestForm
              isNew={false}
              initialDomain=""
              profile={profile}
              cards={cards}
              onCancel={() => onNavigate('dominios')}
              onGoCards={() => onNavigate('tarjetas')}
              onSuccess={async () => {
                await onRefresh();
                setExpanded(true);
              }}
            />
          </div>
        </div>
      </section>
    );
  }

  const sortedSolicitudes = [...(solicitudes || [])].sort((a, b) =>
    String(b.fechaCreacion || '').localeCompare(String(a.fechaCreacion || '')),
  );

  return (
    <section id="v5">
      <div className="band">
        <h1>Servicios de dominio</h1>
        <p className="sub">
          Consulta la disponibilidad de un nombre, registra uno nuevo o transfiere el que ya tienes a ChibchaWeb.
        </p>
      </div>

      <div className="body">
        <div className="dg">
          <article className="dc chk">
            <div>
              <h2>Consultar disponibilidad de dominio</h2>
              <p>Permite verificar si un nombre de dominio está disponible para registrarse.</p>
            </div>
            <form onSubmit={checkAvailability} noValidate>
              <div className="f">
                <label htmlFor="dq">Nombre del dominio</label>
                <div className="row2">
                  <input
                    id="dq"
                    autoComplete="off"
                    placeholder="miempresa.com"
                    inputMode="url"
                    value={query}
                    aria-invalid={queryError ? 'true' : 'false'}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setAvailability(null);
                      setQueryError('');
                    }}
                  />
                  <button className={`add${searching ? ' busy' : ''}`} type="submit" disabled={searching}>
                    <span className="sp" />
                    <span>{searching ? 'Buscando…' : 'Buscar'}</span>
                  </button>
                </div>
                {queryError && <div className="e">{queryError}</div>}
              </div>
            </form>

            <div aria-live="polite">
              {searching && <div className="res rs-ld">Consultando disponibilidad…</div>}
              {!searching && availability && availability.disponible && (
                <div className="res rs-ok">
                  <strong>{availability.domain}</strong> está disponible para registrarse.
                </div>
              )}
              {!searching && availability && !availability.disponible && (
                <div className="res rs-no">Este dominio ya existe y no está disponible</div>
              )}
            </div>

            <button
              className="add"
              type="button"
              disabled={!availability?.disponible}
              onClick={() => onNavigate('nuevo')}
            >
              Registrar Dominio Nuevo
            </button>
          </article>

          <article className="dc trf">
            <img src="/assets/drl-2.png" alt="" />
            <div className="tx">
              <h2>Transferir Dominio Existente</h2>
              <p>
                Si ya tienes un dominio y quieres administrarlo con nosotros, solicita aquí su transferencia a
                ChibchaWeb.
              </p>
              <button className="btn" type="button" onClick={() => onNavigate('transfer')}>
                Transferir dominio
              </button>
            </div>
          </article>
        </div>

        <div className="rp">
          <div className="rh">
            <div>
              <h2>Mis solicitudes de dominio</h2>
              <p>Consulta el número, el tipo y el estado de las solicitudes de dominio que has enviado.</p>
            </div>
            <button
              className="btn"
              type="button"
              aria-expanded={expanded ? 'true' : 'false'}
              onClick={() => setExpanded((p) => !p)}
            >
              <span>{expanded ? 'Ocultar solicitudes' : 'Ver mis solicitudes'}</span>
              <svg className="i chv" viewBox="0 0 24 24">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </div>

          {expanded && (
            <div className="rbd">
              {sortedSolicitudes.length ? (
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Solicitud</th>
                      <th>Dominio</th>
                      <th>Tipo</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedSolicitudes.map((req) => {
                      const code = shortCode('SOL', req.id);
                      const tipo = req.tipo === 'TRANSFERENCIA' ? 'Transferencia' : 'Nuevo dominio';
                      const estado = ESTADO_SOLICITUD_LABELS[req.estado] || req.estado;
                      return (
                        <tr key={req.id}>
                          <td className="tid">{code}</td>
                          <td>{req.dominio}</td>
                          <td>{tipo}</td>
                          <td>{formatShortDate(req.fechaCreacion)}</td>
                          <td>
                            <span className={`bd ${REQ_STATUS_CLASS[req.estado] || 's-pr'}`}>{estado}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <div className="ph">No tienes solicitudes de dominio registradas</div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
