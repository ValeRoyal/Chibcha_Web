package com.chibchaweb.chibchaweb.patrones.templatemethod;

import org.springframework.stereotype.Service;
import java.time.YearMonth;
import java.util.List;

@Service
public class ValidadorTarjetasService {
    private final List<ValidadorTarjeta> validadores = List.of(
            new ValidadorVisa(), new ValidadorMastercard(), new ValidadorDiners());

    public String validarYObtenerFranquicia(String numero, YearMonth vencimiento) {
        String normalizado = numero == null ? "" : numero.replaceAll("[ -]", "");
        String primerErrorBase = null;
        for (ValidadorTarjeta validador : validadores) {
            try {
                validador.validar(normalizado, vencimiento);
                return switch (validador) {
                    case ValidadorVisa ignored -> "VISA";
                    case ValidadorMastercard ignored -> "MASTERCARD";
                    case ValidadorDiners ignored -> "DINERS";
                    default -> throw new IllegalStateException("Validador no reconocido.");
                };
            } catch (IllegalArgumentException error) {
                if (primerErrorBase == null && !"El número no corresponde a la franquicia elegida.".equals(error.getMessage())) {
                    primerErrorBase = error.getMessage();
                }
            }
        }
        if (primerErrorBase != null) {
            throw new IllegalArgumentException(primerErrorBase);
        }
        throw new IllegalArgumentException("La tarjeta no corresponde a las franquicias aceptadas (Visa, Mastercard o Diners).");
    }
}
