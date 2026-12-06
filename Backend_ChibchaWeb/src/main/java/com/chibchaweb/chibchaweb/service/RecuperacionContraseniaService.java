package com.chibchaweb.chibchaweb.service;

import com.chibchaweb.chibchaweb.patrones.factory.CreatorCorreoRecuperacionContrasenia;
import com.chibchaweb.chibchaweb.exception.TokenRecuperacionInvalidoException;

import com.chibchaweb.chibchaweb.model.TokenRecuperacion;
import com.chibchaweb.chibchaweb.model.actores.Usuario;
import com.chibchaweb.chibchaweb.repository.TokenRecuperacionRepository;
import com.chibchaweb.chibchaweb.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.UriComponentsBuilder;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class RecuperacionContraseniaService {
    private static final Logger log = LoggerFactory.getLogger(RecuperacionContraseniaService.class);
    private final UsuarioRepository usuarioRepository;
    private final TokenRecuperacionRepository tokenRepository;
    private final CodificadorContrasenias passwordEncoder;
    private final CreatorCorreoRecuperacionContrasenia creatorCorreo;
    private final String recoveryBaseUrl;
    private final long tokenTtlMinutes;
    private final SecureRandom secureRandom = new SecureRandom();

    public RecuperacionContraseniaService(UsuarioRepository usuarioRepository,
                                          TokenRecuperacionRepository tokenRepository,
                                          CodificadorContrasenias passwordEncoder,
                                          CreatorCorreoRecuperacionContrasenia creatorCorreo,
                                          @Value("${app.auth.recovery.base-url}") String recoveryBaseUrl,
                                          @Value("${app.auth.recovery.token-ttl-minutes:60}") long tokenTtlMinutes) {
        this.usuarioRepository = usuarioRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.creatorCorreo = creatorCorreo;
        this.recoveryBaseUrl = recoveryBaseUrl;
        this.tokenTtlMinutes = tokenTtlMinutes;
    }

    @Transactional
    public void solicitar(String correo) {
        Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(correo.trim()).orElse(null);
        if (usuario == null) {
            return;
        }

        String token = generarToken();
        LocalDateTime ahora = LocalDateTime.now();
        TokenRecuperacion tokenPersistido = tokenRepository.save(new TokenRecuperacion(
                hashToken(token), ahora, ahora.plusMinutes(tokenTtlMinutes), usuario));
        String enlace = UriComponentsBuilder.fromUriString(recoveryBaseUrl)
                .queryParam("token", token).build().encode(StandardCharsets.UTF_8).toUriString();

        if (!creatorCorreo.enviarCorreo(usuario.getCorreo(), enlace, tokenTtlMinutes)) {
            tokenRepository.delete(tokenPersistido);
            log.warn("No se pudo enviar un correo de recuperación; el enlace no quedó activo.");
        }
    }

    @Transactional
    public void restablecer(String token, String nuevaContrasenia) {
        TokenRecuperacion recuperacion = tokenRepository.findByToken(hashToken(token))
                .orElseThrow(() -> new TokenRecuperacionInvalidoException());
        if (Boolean.TRUE.equals(recuperacion.getUsado())
                || !LocalDateTime.now().isBefore(recuperacion.getFechaExpiracion())) {
            throw new TokenRecuperacionInvalidoException();
        }
        Usuario usuario = recuperacion.getUsuario();
        usuario.setContrasenia(passwordEncoder.codificar(nuevaContrasenia));
        recuperacion.setUsado(true);
        usuarioRepository.save(usuario);
        tokenRepository.save(recuperacion);
    }

    private String generarToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hashToken(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception error) {
            throw new IllegalStateException("No fue posible procesar el token de recuperación.", error);
        }
    }
}
