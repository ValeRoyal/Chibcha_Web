package com.chibchaweb.chibchaweb.patrones.proxy;

import com.chibchaweb.chibchaweb.exception.CredencialesIncorrectasException;
import com.chibchaweb.chibchaweb.exception.CuentaBloqueadaException;

import com.chibchaweb.chibchaweb.model.actores.Usuario;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Service
public class ProxyAutenticacion implements ServicioAutenticacion {
    private final ServicioAutenticacion servicioReal;
    private final int maxIntentos;
    private final Duration duracionBloqueo;
    private final ConcurrentMap<String, Integer> intentosFallidos = new ConcurrentHashMap<>();
    private final ConcurrentMap<String, Instant> bloqueosHasta = new ConcurrentHashMap<>();

    public ProxyAutenticacion(ServicioAutenticacionReal servicioReal,
                              @Value("${app.auth.login.max-failed-attempts:3}") int maxIntentos,
                              @Value("${app.auth.login.lock-minutes:15}") long minutosBloqueo) {
        this.servicioReal = servicioReal;
        this.maxIntentos = maxIntentos;
        this.duracionBloqueo = Duration.ofMinutes(minutosBloqueo);
    }

    @Override
    public Usuario autenticar(String correo, String contrasenia) {
        String clave = correo.trim().toLowerCase();
        Instant bloqueadoHasta = bloqueosHasta.get(clave);
        if (bloqueadoHasta != null && Instant.now().isBefore(bloqueadoHasta)) {
            throw new CuentaBloqueadaException(mensajeBloqueo(bloqueadoHasta));
        }
        if (bloqueadoHasta != null) {
            bloqueosHasta.remove(clave, bloqueadoHasta);
            intentosFallidos.remove(clave);
        }

        try {
            Usuario usuario = servicioReal.autenticar(correo, contrasenia);
            intentosFallidos.remove(clave);
            bloqueosHasta.remove(clave);
            return usuario;
        } catch (CredencialesIncorrectasException error) {
            int cantidad = intentosFallidos.merge(clave, 1, Integer::sum);
            if (cantidad >= maxIntentos) {
                Instant hasta = Instant.now().plus(duracionBloqueo);
                bloqueosHasta.put(clave, hasta);
                throw new CuentaBloqueadaException(mensajeBloqueo(hasta));
            }
            throw error;
        }
    }

    private String mensajeBloqueo(Instant hasta) {
        long minutosRestantes = Math.max(1, Duration.between(Instant.now(), hasta).toMinutes() + 1);
        return "La cuenta está bloqueada por intentos fallidos. Intenta de nuevo en "
                + minutosRestantes + " minutos.";
    }
}
