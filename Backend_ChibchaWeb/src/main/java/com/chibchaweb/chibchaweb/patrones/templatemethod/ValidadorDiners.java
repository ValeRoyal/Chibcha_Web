package com.chibchaweb.chibchaweb.patrones.templatemethod;

public class ValidadorDiners extends ValidadorTarjeta {
    @Override protected boolean esFranquiciaValida(String numero) {
        if (numero.length() != 14) return false;
        int prefijoDos = Integer.parseInt(numero.substring(0, 2));
        int prefijoTres = Integer.parseInt(numero.substring(0, 3));
        return (prefijoTres >= 300 && prefijoTres <= 305)
                || prefijoDos == 36 || prefijoDos == 38 || prefijoDos == 39;
    }
}
