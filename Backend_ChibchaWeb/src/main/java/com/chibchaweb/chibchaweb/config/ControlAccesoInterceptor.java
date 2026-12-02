package com.chibchaweb.chibchaweb.config;

import com.chibchaweb.chibchaweb.access.ModuloRequerido;
import com.chibchaweb.chibchaweb.model.actores.Usuario;
import com.chibchaweb.chibchaweb.model.enums.EstadoUsuario;
import com.chibchaweb.chibchaweb.repository.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;
import java.util.UUID;

@Component
public class ControlAccesoInterceptor implements HandlerInterceptor {
    public static final String USUARIO_ACTUAL = "usuarioAutenticado";
    private final UsuarioRepository usuarios;

    public ControlAccesoInterceptor(UsuarioRepository usuarios) { this.usuarios = usuarios; }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws Exception {
        if (!(handler instanceof HandlerMethod method)) return true;
        ModuloRequerido requerido = method.getMethodAnnotation(ModuloRequerido.class);
        if (requerido == null) requerido = method.getBeanType().getAnnotation(ModuloRequerido.class);
        if (requerido == null) return true;

        Object valorSesion = request.getSession(false) == null ? null
                : request.getSession(false).getAttribute("usuarioId");
        if (!(valorSesion instanceof String id)) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return false;
        }
        Usuario usuario = usuarios.findById(UUID.fromString(id)).orElse(null);
        if (usuario == null || usuario.getEstadoUsuario() != EstadoUsuario.ACTIVO) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return false;
        }
        if (usuario.getRol() == null || !usuario.getRol().permite(requerido.value())) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN);
            return false;
        }
        request.setAttribute(USUARIO_ACTUAL, usuario);
        return true;
    }
}
