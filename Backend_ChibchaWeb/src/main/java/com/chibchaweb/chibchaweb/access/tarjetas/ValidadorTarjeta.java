package com.chibchaweb.chibchaweb.access.tarjetas;

import java.time.YearMonth;

public abstract class ValidadorTarjeta {
    public final void validar(String numeroIngresado, YearMonth vencimiento) {
        String numero = numeroIngresado == null ? "" : numeroIngresado.replaceAll("[ -]", "");
        if (!numero.matches("[0-9]{13,19}")) throw new IllegalArgumentException("El número de tarjeta no es válido.");
        if (vencimiento == null || vencimiento.isBefore(YearMonth.now()))
            throw new IllegalArgumentException("La tarjeta está vencida o no tiene vencimiento válido.");
        if (!luhnValido(numero)) throw new IllegalArgumentException("El dígito de control de la tarjeta no es válido.");
        if (!esFranquiciaValida(numero)) throw new IllegalArgumentException("El número no corresponde a la franquicia elegida.");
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
