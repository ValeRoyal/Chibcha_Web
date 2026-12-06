package com.chibchaweb.chibchaweb.patrones.templatemethod;

import java.time.YearMonth;

/**
 * Plantilla (Template Method) para validar tarjetas de crédito soportadas:
 * 1. Normalización y validación de formato/longitud.
 * 2. Validación de fecha de vencimiento vigente.
 * 3. Validación de dígito de control mediante algoritmo de Luhn.
 * 4. Validación de longitud y prefijo específicos de la franquicia.
 */
public abstract class ValidadorTarjeta {
    public final void validar(String numeroIngresado, YearMonth vencimiento) {
        String numero = normalizarNumero(numeroIngresado);
        validarFormatoBase(numero);
        validarVigencia(vencimiento);
        validarLuhn(numero);
        if (!esFranquiciaValida(numero)) {
            throw new IllegalArgumentException("El número no corresponde a la franquicia elegida.");
        }
    }

    protected String normalizarNumero(String numeroIngresado) {
        return numeroIngresado == null ? "" : numeroIngresado.replaceAll("[ -]", "");
    }

    protected void validarFormatoBase(String numero) {
        if (!numero.matches("[0-9]{13,19}")) {
            throw new IllegalArgumentException("El número de tarjeta debe contener entre 13 y 19 dígitos numéricos.");
        }
    }

    protected void validarVigencia(YearMonth vencimiento) {
        if (vencimiento == null || vencimiento.isBefore(YearMonth.now())) {
            throw new IllegalArgumentException("La tarjeta está vencida o no tiene una fecha de vencimiento válida.");
        }
    }

    protected void validarLuhn(String numero) {
        if (!luhnValido(numero)) {
            throw new IllegalArgumentException("El dígito de control de la tarjeta no supera la validación Luhn.");
        }
    }

    protected abstract boolean esFranquiciaValida(String numero);

    private boolean luhnValido(String numero) {
        int suma = 0;
        boolean duplicar = false;
        for (int i = numero.length() - 1; i >= 0; i--) {
            int digito = numero.charAt(i) - '0';
            if (duplicar && (digito *= 2) > 9) digito -= 9;
            suma += digito;
            duplicar = !duplicar;
        }
        return suma % 10 == 0;
    }
}
