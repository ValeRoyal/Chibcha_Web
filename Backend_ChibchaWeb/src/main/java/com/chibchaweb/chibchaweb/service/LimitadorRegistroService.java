package com.chibchaweb.chibchaweb.service;

import com.chibchaweb.chibchaweb.exception.LimiteRegistroExcedidoException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;

@Service
public class LimitadorRegistroService {
    private final int maxRegistros;
    private final long ventanaSegundos;
    private final Clock clock;
    private final Deque<Instant> marcas = new ArrayDeque<>();

    @Autowired
    public LimitadorRegistroService(
            @Value("${app.auth.register.max-requests:30}") int maxRegistros,
            @Value("${app.auth.register.window-seconds:30}") long ventanaSegundos) {
        this(maxRegistros, ventanaSegundos, Clock.systemUTC());
    }

    public LimitadorRegistroService(int maxRegistros, long ventanaSegundos, Clock clock) {
        this.maxRegistros = Math.max(1, maxRegistros);
        this.ventanaSegundos = Math.max(1, ventanaSegundos);
        this.clock = clock;
    }

    public synchronized void validarYRegistrarIntento() {
        Instant ahora = clock.instant();
        Instant limite = ahora.minusSeconds(ventanaSegundos);
        while (!marcas.isEmpty() && !marcas.peekFirst().isAfter(limite)) {
            marcas.removeFirst();
        }
        if (marcas.size() >= maxRegistros) {
            throw new LimiteRegistroExcedidoException(
                    "Demasiadas solicitudes de registro en este momento (máximo "
                            + maxRegistros + " cada " + ventanaSegundos + " segundos). Espera un momento e inténtalo de nuevo.");
        }
        marcas.addLast(ahora);
    }
}
