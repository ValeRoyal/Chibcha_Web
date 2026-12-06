package com.chibchaweb.chibchaweb.controller;

import com.chibchaweb.chibchaweb.dto.InicioSesionRequest;
import com.chibchaweb.chibchaweb.patrones.proxy.ProxyAutenticacion;
import com.chibchaweb.chibchaweb.service.RecuperacionContraseniaService;
import com.chibchaweb.chibchaweb.dto.RegistroClienteRequest;
import com.chibchaweb.chibchaweb.service.RegistroClienteService;
import com.chibchaweb.chibchaweb.dto.RestablecerContraseniaRequest;
import com.chibchaweb.chibchaweb.dto.SolicitudRecuperacionRequest;
import com.chibchaweb.chibchaweb.dto.UsuarioSesionResponse;

import com.chibchaweb.chibchaweb.model.actores.Usuario;
import com.chibchaweb.chibchaweb.model.enums.EstadoUsuario;
import com.chibchaweb.chibchaweb.repository.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AccesoController {
    private final ProxyAutenticacion autenticacion;
    private final RegistroClienteService registroClienteService;
    private final RecuperacionContraseniaService recuperacionService;
    private final UsuarioRepository usuarioRepository;

    public AccesoController(ProxyAutenticacion autenticacion,
                            RegistroClienteService registroClienteService,
                            RecuperacionContraseniaService recuperacionService,
                            UsuarioRepository usuarioRepository) {
        this.autenticacion = autenticacion;
        this.registroClienteService = registroClienteService;
        this.recuperacionService = recuperacionService;
        this.usuarioRepository = usuarioRepository;
    }

    @PostMapping("/login")
    public UsuarioSesionResponse iniciarSesion(@Valid @RequestBody InicioSesionRequest body,
                                                HttpServletRequest request) {
        Usuario usuario = autenticacion.autenticar(body.correo(), body.contrasenia());
        request.getSession(true);
        request.changeSessionId();
        HttpSession session = request.getSession(false);
        session.setAttribute("usuarioId", usuario.getIdUsuario().toString());
        return toResponse(usuario);
    }

    @PostMapping("/registro")
    public ResponseEntity<Void> registrar(@Valid @RequestBody RegistroClienteRequest body) {
        registroClienteService.registrar(body);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioSesionResponse> sesionActual(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null || !(session.getAttribute("usuarioId") instanceof String id)) {
            return ResponseEntity.noContent().build();
        }
        return usuarioRepository.findById(UUID.fromString(id))
                .filter(usuario -> usuario.getEstadoUsuario() == EstadoUsuario.ACTIVO && usuario.getRol() != null)
                .map(usuario -> ResponseEntity.ok(toResponse(usuario)))
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> cerrarSesion(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/recuperacion")
    public ResponseEntity<MensajeResponse> solicitarRecuperacion(
            @Valid @RequestBody SolicitudRecuperacionRequest body) {
        recuperacionService.solicitar(body.correo());
        return ResponseEntity.accepted().body(new MensajeResponse(
                "Si el correo está registrado, recibirás instrucciones para restablecer la contraseña."));
    }

    @PostMapping("/restablecimiento")
    public ResponseEntity<MensajeResponse> restablecerContrasenia(
            @Valid @RequestBody RestablecerContraseniaRequest body) {
        recuperacionService.restablecer(body.token(), body.nuevaContrasenia());
        return ResponseEntity.ok(new MensajeResponse("La contraseña fue actualizada."));
    }

    private UsuarioSesionResponse toResponse(Usuario usuario) {
        return new UsuarioSesionResponse(usuario.getIdUsuario(), usuario.getNombre(),
                usuario.getApellidos(), usuario.getCorreo(), usuario.getRol().getNombre(),
                usuario.getRol().getPermisos().stream().map(com.chibchaweb.chibchaweb.model.Permiso::getModuloPermitido).toList());
    }

    public record MensajeResponse(String mensaje) {
    }
}
