package com.chibchaweb.chibchaweb.patrones.templatemethod;

public class ValidadorVisa extends ValidadorTarjeta {
    @Override protected boolean esFranquiciaValida(String numero) {
        return numero.startsWith("4") && (numero.length() == 13 || numero.length() == 16 || numero.length() == 19);
    }
}
