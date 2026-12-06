import { useEffect, useState } from 'react';
import {
  ESTADO_TICKET_LABELS,
  formatShortDate,
  getJson,
  postJson,
  shortCode,
} from '../../api/client.js';

const STATUS_CLASS = {
  ABIERTO: 's-ab',
  EN_PROCESO: 's-pr',
  RESPONDIDO: 's-re',
  CERRADO: 's-ce',
};

const FILTERS = ['Todos', 'Abierto', 'En proceso', 'Respondido', 'Cerrado'];

export function ClienteTickets({ tickets, loading, onRefresh, onToast }) {
  const [filter, setFilter] = useState('Todos');
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailTicket, setDetailTicket] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [busy, setBusy] = useState(false);
  const [bannerError, setBannerError] = useState('');
  const [form, setForm] = useState({ asunto: '', categoria: '', descripcion: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) {
        setCreateOpen(false);
        setDetailTicket(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [busy]);

  const openCreate = () => {
    setForm({ asunto: '', categoria: '', descripcion: '' });
    setErrors({});
    setBannerError('');
    setDetailTicket(null);
    setCreateOpen(true);
  };

  const openDetail = async (id) => {
    setCreateOpen(false);
    setDetailLoading(true);
    try {
      const detail = await getJson(`/api/cliente/tickets/${id}`);
      setDetailTicket(detail);
    } catch (err) {
      onToast(err.message);
    } finally {
      setDetailLoading(false);
    }
  };

  const validateTicket = () => {
    const next = {};
    if (form.asunto.trim().length < 5) next.asunto = 'Ingresa un asunto de al menos 5 caracteres.';
    if (!form.categoria) next.categoria = 'Selecciona una categoría.';
    if (form.descripcion.trim().length < 20) {
      next.descripcion = 'Describe tu solicitud con al menos 20 caracteres.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submitTicket = async (e) => {
    e.preventDefault();
    if (busy || !validateTicket()) return;
    setBusy(true);
    setBannerError('');
    try {
      await postJson('/api/cliente/tickets', {
        asunto: form.asunto.trim(),
        categoria: form.categoria,
        descripcion: form.descripcion.trim(),
      });
      await onRefresh();
      setCreateOpen(false);
      onToast('Ticket creado correctamente.');
    } catch (err) {
      setBannerError(err.message || 'No pudimos enviar el ticket. Tus datos se conservaron; inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  const visibleTickets = (tickets || [])
    .filter((t) => {
      const label = ESTADO_TICKET_LABELS[t.estado] || t.estado;
      const matchesFilter = filter === 'Todos' || label === filter;
      const code = shortCode('TCK', t.id);
      const q = query.trim().toLowerCase();
      const matchesQuery = !q || `${t.asunto} ${t.id} ${code}`.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    })
    .sort((a, b) => String(b.fechaCreacion || '').localeCompare(String(a.fechaCreacion || '')));

  const drawerVisible = createOpen || Boolean(detailTicket);

  return (
    <>
      <section id="v4">
        <div className="band">
          <div className="hd">
            <div>
              <h1>Mis tickets</h1>
              <p className="sub">Consulta tus solicitudes de soporte y haz seguimiento a su estado.</p>
            </div>
            <button className="add" type="button" onClick={openCreate}>
              <svg className="i" viewBox="0 0 24 24">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Crear ticket
            </button>
          </div>
        </div>

        <div className="body">
          {loading ? (
            <div className="ph">Cargando tus tickets…</div>
          ) : !tickets.length ? (
            <div className="empty">
              <img src="/assets/drd-3.png" alt="" />
              <h2>Aún no tienes tickets</h2>
              <p>Crea un ticket para contactar a soporte y hacer seguimiento a tu solicitud.</p>
              <button className="add" type="button" onClick={openCreate}>
                Crear ticket
              </button>
            </div>
          ) : (
            <>
              <div className="tb">
                <div className="sr">
                  <svg className="i" viewBox="0 0 24 24">
                    <circle cx="11" cy="11" r="6.5" />
                    <path d="M16 16l4 4" />
                  </svg>
                  <input
                    id="qs"
                    type="search"
                    autoComplete="off"
                    placeholder="Buscar por asunto o número"
                    aria-label="Buscar tickets"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <div className="chips" role="group" aria-label="Filtrar por estado">
                  {FILTERS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      className="chip"
                      aria-pressed={filter === f ? 'true' : 'false'}
                      onClick={() => setFilter(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {visibleTickets.length ? (
                <div className="tl">
                  <div className="tr th">
                    <span>Ticket</span>
                    <span>Asunto</span>
                    <span>Creado</span>
                    <span>Actualizado</span>
                    <span>Estado</span>
                    <span />
                  </div>
                  {visibleTickets.map((t) => {
                    const code = shortCode('TCK', t.id);
                    const statusText = ESTADO_TICKET_LABELS[t.estado] || t.estado;
                    return (
                      <div className="tr" key={t.id}>
                        <span className="tid">{code}</span>
                        <div>
                          <div className="sj">{t.asunto}</div>
                          <div className="tc">Soporte técnico</div>
                        </div>
                        <span className="dt" data-l="Creado">
                          {formatShortDate(t.fechaCreacion)}
                        </span>
                        <span className="dt" data-l="Actualizado">
                          {formatShortDate(t.fechaActualizacion)}
                        </span>
                        <span className={`bd ${STATUS_CLASS[t.estado] || 's-pr'}`}>{statusText}</span>
                        <button
                          className="lk"
                          type="button"
                          disabled={detailLoading}
                          onClick={() => openDetail(t.id)}
                          aria-label={`Ver detalles del ticket ${code}`}
                        >
                          Ver detalles
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="ph">No hay tickets que coincidan con tu búsqueda o filtro.</div>
              )}
            </>
          )}
        </div>
      </section>

      <div
        className={`scrim${drawerVisible ? ' show' : ''}`}
        onClick={() => {
          if (!busy) {
            setCreateOpen(false);
            setDetailTicket(null);
          }
        }}
      />

      <div
        className={`dr${createOpen ? ' show' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cdt"
      >
        <form onSubmit={submitTicket} noValidate>
          <div>
            <h2 id="cdt">Crear ticket</h2>
            <p className="n">Cuéntanos qué necesitas y soporte hará seguimiento a tu solicitud.</p>
          </div>
          {bannerError && (
            <div className="bn show" role="alert">
              {bannerError}
            </div>
          )}
          <div className="f">
            <label htmlFor="ta">Asunto</label>
            <input
              id="ta"
              maxLength={100}
              autoComplete="off"
              placeholder="Resume tu solicitud"
              value={form.asunto}
              aria-invalid={errors.asunto ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, asunto: e.target.value }))}
            />
            {errors.asunto && <div className="e">{errors.asunto}</div>}
          </div>
          <div className="f">
            <label htmlFor="tcg">Categoría</label>
            <select
              id="tcg"
              value={form.categoria}
              aria-invalid={errors.categoria ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, categoria: e.target.value }))}
            >
              <option value="">Selecciona una categoría</option>
              <option>Hosting</option>
              <option>Dominios</option>
              <option>Tarjetas y pagos</option>
              <option>Otro</option>
            </select>
            {errors.categoria && <div className="e">{errors.categoria}</div>}
          </div>
          <div className="f">
            <label htmlFor="tdd">Descripción detallada</label>
            <textarea
              id="tdd"
              maxLength={1000}
              placeholder="Describe el problema o la solicitud con el mayor detalle posible"
              value={form.descripcion}
              aria-invalid={errors.descripcion ? 'true' : 'false'}
              onChange={(e) => setForm((p) => ({ ...p, descripcion: e.target.value }))}
            />
            <div className="h">Mínimo 20 caracteres.</div>
            {errors.descripcion && <div className="e">{errors.descripcion}</div>}
          </div>
          <div className="fb">
            <button
              type="button"
              className="btn"
              onClick={() => {
                if (!busy) setCreateOpen(false);
              }}
            >
              Cancelar
            </button>
            <button type="submit" className={`add${busy ? ' busy' : ''}`} disabled={busy}>
              <span className="sp" />
              <span>{busy ? 'Enviando…' : 'Enviar ticket'}</span>
            </button>
          </div>
        </form>
      </div>

      <div
        className={`dr${detailTicket ? ' show' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Detalles del ticket"
      >
        {detailTicket && (
          <div className="pn">
            <div>
              <p className="tid" style={{ margin: 0 }}>
                {shortCode('TCK', detailTicket.id)}
              </p>
              <h2>{detailTicket.asunto}</h2>
            </div>
            <span className={`bd ${STATUS_CLASS[detailTicket.estado] || 's-pr'}`}>
              {ESTADO_TICKET_LABELS[detailTicket.estado] || detailTicket.estado}
            </span>
            <dl className="dl">
              <dt>Categoría</dt>
              <dd>{detailTicket.categoria || 'Soporte general'}</dd>
              <dt>Creado</dt>
              <dd>{formatShortDate(detailTicket.fechaCreacion)}</dd>
              <dt>Actualizado</dt>
              <dd>{formatShortDate(detailTicket.fechaActualizacion)}</dd>
            </dl>
            <div>
              <h3>Tu solicitud</h3>
              <p className="rq">{detailTicket.descripcion}</p>
            </div>
            <div>
              <h3>Seguimiento</h3>
              <ul className="tm">
                {detailTicket.historial?.length ? (
                  detailTicket.historial.map((entry) => (
                    <li key={entry.id}>
                      {entry.contenido}
                      <small>
                        {entry.autor} · {formatShortDate(entry.fecha)}
                      </small>
                    </li>
                  ))
                ) : (
                  <li>
                    Ticket creado
                    <small>{formatShortDate(detailTicket.fechaCreacion)}</small>
                  </li>
                )}
              </ul>
              <p className="n" style={{ margin: 0 }}>
                Las respuestas de soporte se mostrarán aquí cuando estén disponibles.
              </p>
            </div>
            <div className="fb">
              <button className="btn" type="button" onClick={() => setDetailTicket(null)}>
                Cerrar
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
