export function ClienteInicio({ nombre, onNavigate }) {
  return (
    <section id="v1">
      <div className="band">
        <h1>¡Hola, {nombre || 'Cliente'}!</h1>
        <p className="sub">Administra tus servicios y mantén todo bajo control desde un solo lugar.</p>
      </div>
      <div className="body">
        <div className="grid">
          <article className="card big">
            <div className="tx">
              <h2>Servicios de dominio</h2>
              <p>Consulta y administra tus dominios y servicios de alojamiento web contratados.</p>
              <button className="btn" type="button" onClick={() => onNavigate('dominios')}>
                Gestionar servicios
              </button>
            </div>
            <img src="/assets/drd-1.png" alt="" />
          </article>

          <article className="card tk">
            <div className="tx">
              <h2>Mis tickets</h2>
              <p>
                Consulta el estado de tus solicitudes y mantén el seguimiento de tus conversaciones con soporte.
              </p>
              <button className="btn" type="button" onClick={() => onNavigate('tickets')}>
                Ver mis tickets
              </button>
            </div>
            <img src="/assets/drl-0.png" alt="" />
          </article>

          <article className="card tj">
            <div className="tx">
              <h2>Mis tarjetas</h2>
              <p>Administra los métodos de pago registrados en tu cuenta de forma sencilla y segura.</p>
              <button className="btn" type="button" onClick={() => onNavigate('tarjetas')}>
                Gestionar tarjetas
              </button>
            </div>
            <img src="/assets/drl-3.png" alt="" />
          </article>
        </div>
      </div>
    </section>
  );
}
