package com.chibchaweb.chibchaweb.access;

public class TokenRecuperacionInvalidoException extends RuntimeException {
    public TokenRecuperacionInvalidoException() {
        super("El enlace de recuperación no es válido o ya expiró.");
    }
}
