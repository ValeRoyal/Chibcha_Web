package com.chibchaweb.chibchaweb.service;

import com.chibchaweb.chibchaweb.dto.ActualizarPerfilRequest;
import com.chibchaweb.chibchaweb.exception.ConflictoRegistroException;

import com.chibchaweb.chibchaweb.model.actores.Usuario;
import com.chibchaweb.chibchaweb.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Locale;
import java.util.UUID;

@Service
public class PerfilUsuarioService {
    private final UsuarioRepository usuarios;
    public PerfilUsuarioService(UsuarioRepository usuarios) { this.usuarios = usuarios; }

    @Transactional(readOnly = true)
    public Usuario consultar(UUID id) { return usuarios.findById(id).orElseThrow(() -> new EntityNotFoundException("No se encontró el usuario.")); }

    @Transactional
    public Usuario actualizar(UUID id, ActualizarPerfilRequest request) {
        Usuario usuario = consultar(id);
        String correo = request.correo().trim().toLowerCase(Locale.ROOT);
        usuarios.findByCorreoIgnoreCase(correo).filter(otro -> !otro.getIdUsuario().equals(id))
                .ifPresent(otro -> { throw new ConflictoRegistroException("El correo ya está registrado."); });
        usuarios.findByIdentificacion(request.identificacion().trim()).filter(otro -> !otro.getIdUsuario().equals(id))
                .ifPresent(otro -> { throw new ConflictoRegistroException("La identificación ya está registrada."); });
        usuario.setNombre(request.nombre().trim());
        usuario.setApellidos(request.apellidos().trim());
        usuario.setIdentificacion(request.identificacion().trim());
        usuario.setCorreo(correo);
        usuario.setPais(request.pais());
        usuario.setCiudad(request.ciudad().trim());
        usuario.setDireccionResidencia(request.direccionResidencia() == null || request.direccionResidencia().isBlank()
                ? null : request.direccionResidencia().trim());
        usuario.setTelefono(request.telefono().trim());
        return usuarios.save(usuario);
    }
}
