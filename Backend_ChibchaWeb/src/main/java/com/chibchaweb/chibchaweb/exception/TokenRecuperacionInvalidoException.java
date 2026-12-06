package com.chibchaweb.chibchaweb.exception;

public class TokenRecuperacionInvalidoException extends RuntimeException {
    public TokenRecuperacionInvalidoException() {
        super("El enlace de recuperación no es válido o ya expiró.");
    }
}
