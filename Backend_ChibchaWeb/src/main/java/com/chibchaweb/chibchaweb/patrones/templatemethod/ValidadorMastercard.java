package com.chibchaweb.chibchaweb.patrones.templatemethod;

public class ValidadorMastercard extends ValidadorTarjeta {
    @Override protected boolean esFranquiciaValida(String numero) {
        if (numero.length() != 16) return false;
        int prefijoDos = Integer.parseInt(numero.substring(0, 2));
        int prefijoCuatro = Integer.parseInt(numero.substring(0, 4));
        return (prefijoDos >= 51 && prefijoDos <= 55) || (prefijoCuatro >= 2221 && prefijoCuatro <= 2720);
    }
}
