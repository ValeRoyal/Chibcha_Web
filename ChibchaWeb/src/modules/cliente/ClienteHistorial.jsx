import {
  ESTADO_PAGO_LABELS,
  PERIODICIDAD_LABELS,
  formatCop,
  formatShortDate,
  shortCode,
} from '../../api/client.js';

const PAY_BADGE = {
  PAGADO: 's-re',
  PENDIENTE: 's-pr',
  FALLIDO: 's-ab',
};

export function ClienteHistorial({
  receipts,
  profile,
  selectedReceipt,
  loading,
  onSelectReceipt,
  onBackToHistory,
}) {
  if (selectedReceipt) {
    const recCode = shortCode('REC', selectedReceipt.id);
    const statusText = ESTADO_PAGO_LABELS[selectedReceipt.estado] || selectedReceipt.estado;
    const totalFormatted = formatCop(selectedReceipt.valor).replace(' COP', '');

    return (
      <section id="v9">
        <div className="band">
          <button className="bk" type="button" onClick={onBackToHistory}>
            ← Volver al historial
          </button>
          <h1>Recibo {recCode}</h1>
          <p className="sub">Comprobante del pago registrado en tu cuenta.</p>
        </div>

        <div className="body">
          <div className="rwrap">
            <article className="rcp">
              <img className="wmk" src="/assets/receipt-wmk.png" alt="" />
              <header className="rh2">
                <div className="brand">
                  <img src="/assets/logo-brand.png" alt="" />
                  <div>
                    <div className="bn2">ChibchaWeb</div>
                    <div className="bs">Alojamiento web y servicios de dominio · Sugamuxi, Colombia</div>
                  </div>
                </div>
                <div className="rt2">
                  <span className="lbl">Comprobante de pago</span>
                  <span className="num">{recCode}</span>
                  <span className={`bd ${PAY_BADGE[selectedReceipt.estado] || 's-re'}`}>{statusText}</span>
                </div>
              </header>

              <div className="mg">
                <div>
                  <span className="k">Número de recibo</span>
                  <span className="v">{recCode}</span>
                </div>
                <div>
                  <span className="k">Fecha de emisión</span>
                  <span className="v">{formatShortDate(selectedReceipt.fechaEmision)}</span>
                </div>
                <div>
                  <span className="k">Periodicidad</span>
                  <span className="v">
                    {PERIODICIDAD_LABELS[selectedReceipt.periodicidad] || selectedReceipt.periodicidad || '—'}
                  </span>
                </div>
                <div>
                  <span className="k">Moneda</span>
                  <span className="v">COP</span>
                </div>
              </div>

              <div className="rb">
                <h3>Cliente</h3>
                <dl className="dl">
                  <dt>Nombre</dt>
                  <dd>
                    {profile ? `${profile.nombre} ${profile.apellidos}` : '—'}
                  </dd>
                  <dt>Identificación</dt>
                  <dd>{profile?.identificacion || <span className="nd">No disponible</span>}</dd>
                </dl>
              </div>

              <div className="rb">
                <h3>Información del servicio</h3>
                <dl className="dl">
                  <dt>Dominio asociado</dt>
                  <dd>{selectedReceipt.dominio || '—'}</dd>
                  <dt>Concepto</dt>
                  <dd>{selectedReceipt.concepto || 'Servicio de hosting y dominio'}</dd>
                </dl>
              </div>

              <div className="rb">
                <h3>Detalle del cobro</h3>
                <div className="ln">
                  <span>
                    Servicio contratado
                    <br />
                    <small style={{ color: 'var(--ink2)' }}>
                      {selectedReceipt.concepto || 'Servicio de alojamiento web'}
                    </small>
                  </span>
                  <span>{formatCop(selectedReceipt.valor)}</span>
                </div>
              </div>

              <div className="rtot-standalone">
                <span className="k">Total</span>
                <div className="amt">
                  <strong>{totalFormatted}</strong>
                  <span className="cur">COP</span>
                </div>
              </div>

              <div className="ok2">
                <span className="ck">
                  <svg className="i" viewBox="0 0 24 24">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
                <div>
                  <strong>
                    {selectedReceipt.estado === 'PAGADO'
                      ? 'Pago registrado correctamente'
                      : `Estado del recibo: ${statusText}`}
                  </strong>
                </div>
              </div>
            </article>

            <div className="ract">
              <button className="btn" type="button" onClick={onBackToHistory}>
                ← Volver al historial
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const sortedReceipts = [...(receipts || [])].sort((a, b) =>
    String(b.fechaEmision || '').localeCompare(String(a.fechaEmision || '')),
  );

  return (
    <section id="v8">
      <div className="band">
        <h1>Historial de pagos</h1>
        <p className="sub">
          Consulta tus recibos y revisa los detalles de los pagos asociados a tus solicitudes y servicios.
        </p>
      </div>

      <div className="body">
        {loading ? (
          <div className="ph">Cargando tus recibos…</div>
        ) : !sortedReceipts.length ? (
          <div className="empty">
            <img src="/assets/drd-4.png" alt="" />
            <h2>Aún no tienes recibos de pago disponibles</h2>
            <p>Cuando se confirme un pago asociado a tus solicitudes o servicios, su recibo aparecerá aquí.</p>
          </div>
        ) : (
          <div className="pl">
            <div className="pt pth">
              <span>Recibo</span>
              <span>Periodicidad</span>
              <span>Dominio y concepto</span>
              <span>Fecha</span>
              <span>Valor</span>
              <span>Estado</span>
              <span />
            </div>
            {sortedReceipts.map((r) => {
              const code = shortCode('REC', r.id);
              const statusText = ESTADO_PAGO_LABELS[r.estado] || r.estado;
              return (
                <div className="pt" key={r.id}>
                  <span className="rn">{code}</span>
                  <span>
                    <span className="sq">
                      {PERIODICIDAD_LABELS[r.periodicidad] || r.periodicidad || '—'}
                    </span>
                  </span>
                  <div className="c3">
                    <div className="sj">{r.dominio || 'Servicio ChibchaWeb'}</div>
                    <div className="tc">{r.concepto || '—'}</div>
                  </div>
                  <span className="c4">{formatShortDate(r.fechaEmision)}</span>
                  <span className="vl c5">{formatCop(r.valor)}</span>
                  <span className={`bd ${PAY_BADGE[r.estado] || 's-re'}`}>{statusText}</span>
                  <button
                    className="lk"
                    type="button"
                    onClick={() => onSelectReceipt(r)}
                    aria-label={`Ver recibo ${code}`}
                  >
                    Ver recibo
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
