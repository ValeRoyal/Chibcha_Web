package com.chibchaweb.chibchaweb.patrones.proxy;

import com.chibchaweb.chibchaweb.service.CodificadorContrasenias;
import com.chibchaweb.chibchaweb.exception.CredencialesIncorrectasException;

import com.chibchaweb.chibchaweb.model.actores.Usuario;
import com.chibchaweb.chibchaweb.model.enums.EstadoUsuario;
import com.chibchaweb.chibchaweb.repository.UsuarioRepository;
import org.springframework.stereotype.Service;

@Service
public class ServicioAutenticacionReal implements ServicioAutenticacion {
    private final UsuarioRepository usuarioRepository;
    private final CodificadorContrasenias passwordEncoder;

    public ServicioAutenticacionReal(UsuarioRepository usuarioRepository,
                                     CodificadorContrasenias passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public Usuario autenticar(String correo, String contrasenia) {
        Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(correo.trim())
                .orElseThrow(CredencialesIncorrectasException::new);
        if (!passwordEncoder.coincide(contrasenia, usuario.getContrasenia())
                || usuario.getEstadoUsuario() == null
                || usuario.getEstadoUsuario() == EstadoUsuario.INACTIVO
                || usuario.getRol() == null) {
            throw new CredencialesIncorrectasException();
        }
        return usuario;
    }
}
