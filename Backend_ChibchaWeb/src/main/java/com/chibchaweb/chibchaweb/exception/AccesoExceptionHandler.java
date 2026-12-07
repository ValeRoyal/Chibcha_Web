package com.chibchaweb.chibchaweb.exception;

import jakarta.validation.ConstraintViolationException;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

@RestControllerAdvice
public class AccesoExceptionHandler {

    @ExceptionHandler(CredencialesIncorrectasException.class)
    ResponseEntity<Map<String, String>> credencialesIncorrectas() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("mensaje", "El correo o la contraseña son incorrectos."));
    }

    @ExceptionHandler(CuentaBloqueadaException.class)
    ResponseEntity<Map<String, String>> cuentaBloqueada(CuentaBloqueadaException error) {
        return ResponseEntity.status(HttpStatus.LOCKED)
                .body(Map.of("mensaje", error.getMessage()));
    }

    @ExceptionHandler(ConflictoRegistroException.class)
    ResponseEntity<Map<String, String>> conflictoRegistro(ConflictoRegistroException error) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", error.getMessage()));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<Map<String, String>> conflictoPersistencia() {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("mensaje", "El correo o la identificación ya están registrados."));
    }

    @ExceptionHandler(TokenRecuperacionInvalidoException.class)
    ResponseEntity<Map<String, String>> tokenInvalido(TokenRecuperacionInvalidoException error) {
        return ResponseEntity.badRequest().body(Map.of("mensaje", error.getMessage()));
    }

    @ExceptionHandler(EntityNotFoundException.class)
    ResponseEntity<Map<String, String>> noEncontrado(EntityNotFoundException error) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("mensaje", error.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Map<String, String>> datosInvalidos(MethodArgumentNotValidException error) {
        String mensaje = error.getBindingResult().getFieldErrors().stream()
                .findFirst().map(fieldError -> "Revisa el campo " + fieldError.getField() + ".")
                .orElse("Los datos enviados no son válidos.");
        return ResponseEntity.badRequest().body(Map.of("mensaje", mensaje));
    }

    @ExceptionHandler(ConstraintViolationException.class)
    ResponseEntity<Map<String, String>> constraintInvalido() {
        return ResponseEntity.badRequest().body(Map.of("mensaje", "Los datos enviados no son válidos."));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<Map<String, String>> solicitudInvalida(IllegalArgumentException error) {
        return ResponseEntity.badRequest().body(Map.of("mensaje", error.getMessage()));
    }

    @ExceptionHandler(LimiteRegistroExcedidoException.class)
    ResponseEntity<Map<String, String>> limiteRegistroExcedido(LimiteRegistroExcedidoException error) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(Map.of("mensaje", error.getMessage()));
    }
}
