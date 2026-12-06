package com.chibchaweb.chibchaweb.controller;

import com.chibchaweb.chibchaweb.dto.ActualizarPerfilRequest;
import com.chibchaweb.chibchaweb.config.ModuloRequerido;
import com.chibchaweb.chibchaweb.service.PerfilUsuarioService;
import com.chibchaweb.chibchaweb.dto.UsuarioAdminResponse;

import com.chibchaweb.chibchaweb.config.ControlAccesoInterceptor;
import com.chibchaweb.chibchaweb.model.actores.Usuario;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/usuarios/perfil")
@ModuloRequerido("PERFIL")
public class PerfilUsuarioController {
    private final PerfilUsuarioService service;
    public PerfilUsuarioController(PerfilUsuarioService service) { this.service = service; }
    @GetMapping public UsuarioAdminResponse consultar(HttpServletRequest request) { return respuesta(actual(request)); }
    @PutMapping public UsuarioAdminResponse actualizar(@Valid @RequestBody ActualizarPerfilRequest body, HttpServletRequest request) {
        return respuesta(service.actualizar(actual(request).getIdUsuario(), body));
    }
    private Usuario actual(HttpServletRequest request) {
        return (Usuario) request.getAttribute(ControlAccesoInterceptor.USUARIO_ACTUAL);
    }
    private UsuarioAdminResponse respuesta(Usuario u) {
        return new UsuarioAdminResponse(u.getIdUsuario(), u.getNombre(), u.getApellidos(), u.getIdentificacion(),
                u.getCorreo(), u.getPais(), u.getCiudad(), u.getDireccionResidencia(), u.getTelefono(),
                u.getRol() == null ? null : u.getRol().getNombre(), u.getEstadoUsuario(), u.getFechaRegistro());
    }
}
