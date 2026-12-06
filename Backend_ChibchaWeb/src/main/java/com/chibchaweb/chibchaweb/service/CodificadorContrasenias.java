package com.chibchaweb.chibchaweb.service;

import org.springframework.stereotype.Component;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

@Component
public class CodificadorContrasenias {
    private static final int ITERACIONES = 120_000;
    private static final int BITS = 256;
    private final SecureRandom random = new SecureRandom();

    public String codificar(String contrasenia) {
        byte[] sal = new byte[16];
        random.nextBytes(sal);
        byte[] hash = derivar(contrasenia, sal);
        return "pbkdf2$" + ITERACIONES + "$" + Base64.getEncoder().encodeToString(sal)
                + "$" + Base64.getEncoder().encodeToString(hash);
    }

    public boolean coincide(String contrasenia, String codificada) {
        if (codificada != null && (codificada.startsWith("$2a$") || codificada.startsWith("$2b$")
                || codificada.startsWith("$2y$"))) {
            try { return org.mindrot.jbcrypt.BCrypt.checkpw(contrasenia, codificada); }
            catch (IllegalArgumentException error) { return false; }
        }
        try {
            String[] partes = codificada.split("\\$");
            if (partes.length != 4 || !partes[0].equals("pbkdf2")) return false;
            byte[] sal = Base64.getDecoder().decode(partes[2]);
            byte[] esperado = Base64.getDecoder().decode(partes[3]);
            return MessageDigest.isEqual(esperado, derivar(contrasenia, sal, Integer.parseInt(partes[1])));
        } catch (RuntimeException error) {
            return false;
        }
    }

    private byte[] derivar(String contrasenia, byte[] sal) { return derivar(contrasenia, sal, ITERACIONES); }
    private byte[] derivar(String contrasenia, byte[] sal, int iteraciones) {
        try {
            PBEKeySpec spec = new PBEKeySpec(contrasenia.toCharArray(), sal, iteraciones, BITS);
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
        } catch (Exception error) {
            throw new IllegalStateException("No fue posible proteger la contraseña.", error);
        }
    }
}
