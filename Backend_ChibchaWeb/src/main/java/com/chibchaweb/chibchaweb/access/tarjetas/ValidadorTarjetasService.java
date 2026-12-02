package com.chibchaweb.chibchaweb.access.tarjetas;

import org.springframework.stereotype.Service;
import java.time.YearMonth;
import java.util.List;

@Service
public class ValidadorTarjetasService {
    private final List<ValidadorTarjeta> validadores = List.of(
            new ValidadorVisa(), new ValidadorMastercard(), new ValidadorDiners());

    public String validarYObtenerFranquicia(String numero, YearMonth vencimiento) {
        String normalizado = numero == null ? "" : numero.replaceAll("[ -]", "");
        for (ValidadorTarjeta validador : validadores) {
            try {
                validador.validar(normalizado, vencimiento);
                return switch (validador) {
                    case ValidadorVisa ignored -> "VISA";
                    case ValidadorMastercard ignored -> "MASTERCARD";
                    case ValidadorDiners ignored -> "DINERS";
                    default -> throw new IllegalStateException("Validador no reconocido.");
                };
            } catch (IllegalArgumentException ignored) {
                // Se prueban las reglas de la siguiente franquicia soportada.
            }
        }
        throw new IllegalArgumentException("La tarjeta no supera las validaciones de Visa, Mastercard o Diners.");
    }
}
