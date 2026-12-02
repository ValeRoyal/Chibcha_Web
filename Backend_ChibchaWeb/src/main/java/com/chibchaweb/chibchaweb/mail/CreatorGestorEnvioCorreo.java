package com.chibchaweb.chibchaweb.mail;

public abstract class CreatorGestorEnvioCorreo {
    private final ServicioCorreo servicioCorreo;

    protected CreatorGestorEnvioCorreo(ServicioCorreo servicioCorreo) {
        this.servicioCorreo = servicioCorreo;
    }

    protected abstract ProductCorreo crearCorreo(String destinatario, String enlace,
                                                  long vigenciaMinutos);

    public final boolean enviarCorreo(String destinatario, String enlace, long vigenciaMinutos) {
        return servicioCorreo.enviar(crearCorreo(destinatario, enlace, vigenciaMinutos));
    }
}
