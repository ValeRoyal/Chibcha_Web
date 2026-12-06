package com.chibchaweb.chibchaweb.patrones.factory;

import org.springframework.stereotype.Component;

@Component
public class CreatorCorreoRecuperacionContrasenia
        extends CreatorGestorEnvioCorreo<CreatorCorreoRecuperacionContrasenia.DatosRecuperacion> {

    public CreatorCorreoRecuperacionContrasenia(ServicioCorreo servicioCorreo) {
        super(servicioCorreo);
    }

    public boolean enviarCorreo(String destinatario, String enlace, long vigenciaMinutos) {
        return enviar(new DatosRecuperacion(destinatario, enlace, vigenciaMinutos));
    }

    @Override
    protected ProductCorreo crearCorreo(DatosRecuperacion datos) {
        String asunto = "Recuperación de contraseña - ChibchaWEB";
        String cuerpo = "Recibimos una solicitud para restablecer la contraseña de tu cuenta. "
                + "El enlace vence en " + datos.vigenciaMinutos() + " minutos:\n\n" + datos.enlace()
                + "\n\nSi no solicitaste este cambio, puedes ignorar este mensaje.";
        return new CorreoRecuperacionContrasenia(datos.destinatario(), asunto, cuerpo);
    }

    public record DatosRecuperacion(String destinatario, String enlace, long vigenciaMinutos) {}
}
