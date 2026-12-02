package com.chibchaweb.chibchaweb.mail;

import org.springframework.stereotype.Component;

@Component
public class CreatorCorreoRecuperacionContrasenia extends CreatorGestorEnvioCorreo {
    public CreatorCorreoRecuperacionContrasenia(ServicioCorreo servicioCorreo) {
        super(servicioCorreo);
    }

    @Override
    protected ProductCorreo crearCorreo(String destinatario, String enlace,
                                        long vigenciaMinutos) {
        String asunto = "Recuperación de contraseña - ChibchaWEB";
        String cuerpo = "Recibimos una solicitud para restablecer la contraseña de tu cuenta. "
                + "El enlace vence en " + vigenciaMinutos + " minutos:\n\n" + enlace
                + "\n\nSi no solicitaste este cambio, puedes ignorar este mensaje.";
        return new CorreoRecuperacionContrasenia(destinatario, asunto, cuerpo);
    }
}
