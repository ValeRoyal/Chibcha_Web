package com.chibchaweb.chibchaweb.patrones.factory;

public abstract class CreatorGestorEnvioCorreo<D> {
    private final ServicioCorreo servicioCorreo;

    protected CreatorGestorEnvioCorreo(ServicioCorreo servicioCorreo) {
        this.servicioCorreo = servicioCorreo;
    }

    protected abstract ProductCorreo crearCorreo(D datos);

    public final boolean enviar(D datos) {
        return servicioCorreo.enviar(crearCorreo(datos));
    }
}
