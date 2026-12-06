package com.chibchaweb.chibchaweb.service;

import com.chibchaweb.chibchaweb.dto.ActualizarUsuarioAdminRequest;
import com.chibchaweb.chibchaweb.exception.ConflictoRegistroException;
import com.chibchaweb.chibchaweb.dto.CrearUsuarioAdminRequest;
import com.chibchaweb.chibchaweb.dto.UsuarioAdminResponse;

import com.chibchaweb.chibchaweb.model.actores.*;
import com.chibchaweb.chibchaweb.model.Rol;
import com.chibchaweb.chibchaweb.model.enums.EstadoUsuario;
import com.chibchaweb.chibchaweb.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import com.chibchaweb.chibchaweb.repository.RolRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class GestionUsuariosAdminService {
    private final UsuarioRepository usuarioRepository;
    private final CodificadorContrasenias passwordEncoder;
    private final RolRepository rolRepository;

    public GestionUsuariosAdminService(UsuarioRepository usuarioRepository,
                                       CodificadorContrasenias passwordEncoder, RolRepository rolRepository) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.rolRepository = rolRepository;
    }

    @Transactional(readOnly = true)
    public List<UsuarioAdminResponse> buscar(String termino) {
        List<Usuario> resultados = (termino == null || termino.isBlank())
                ? usuarioRepository.findAllByOrderByFechaRegistroDesc()
                : usuarioRepository.buscar(termino.trim());
        return resultados.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public UsuarioAdminResponse consultar(UUID id) {
        return toResponse(obtener(id));
    }

    @Transactional
    public UsuarioAdminResponse crear(CrearUsuarioAdminRequest request) {
        String correo = request.correo().trim().toLowerCase(Locale.ROOT);
        String identificacion = request.identificacion().trim();
        validarUnicidad(correo, identificacion, null);
        String claveCifrada = passwordEncoder.codificar(request.contrasenia());
        String direccion = normalizarDireccion(request.direccionResidencia());
        Rol rol = rolRepository.findByNombreIgnoreCase(request.rol().trim())
                .orElseThrow(() -> new IllegalStateException("No existe el rol seleccionado."));

        Usuario usuario = switch (rol.getNombre()) {
            case "CLIENTE" -> new Cliente(request.nombre().trim(), request.apellidos().trim(),
                    identificacion, correo, claveCifrada, request.pais(), request.ciudad().trim(),
                    direccion, request.telefono().trim(), rol);
            case "DISTRIBUIDOR" -> new Distribuidor(request.nombre().trim(), request.apellidos().trim(),
                    identificacion, correo, claveCifrada, request.pais(), request.ciudad().trim(),
                    direccion, request.telefono().trim(), rol);
            case "ANALISTA_DE_DOMINIOS" -> new AnalistaDominios(request.nombre().trim(),
                    request.apellidos().trim(), identificacion, correo, claveCifrada,
                    request.pais(), request.ciudad().trim(), direccion, request.telefono().trim(), rol);
            case "ANALISTA_DE_DISTRIBUIDORES" -> new AnalistaDistribuidores(request.nombre().trim(),
                    request.apellidos().trim(), identificacion, correo, claveCifrada,
                    request.pais(), request.ciudad().trim(), direccion, request.telefono().trim(), rol);
            case "ADMINISTRADOR_DE_USUARIOS" -> new AdministradorUsuarios(request.nombre().trim(),
                    request.apellidos().trim(), identificacion, correo, claveCifrada,
                    request.pais(), request.ciudad().trim(), direccion, request.telefono().trim(), rol);
            case "SOPORTE_TECNICO" -> new SoporteTecnico(request.nombre().trim(),
                    request.apellidos().trim(), identificacion, correo, claveCifrada,
                    request.pais(), request.ciudad().trim(), direccion, request.telefono().trim(), rol);
            default -> throw new IllegalArgumentException("El rol seleccionado no tiene un tipo de usuario asociado.");
        };
        return toResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public UsuarioAdminResponse actualizar(UUID id, ActualizarUsuarioAdminRequest request) {
        Usuario usuario = obtener(id);
        String correo = request.correo().trim().toLowerCase(Locale.ROOT);
        String identificacion = request.identificacion().trim();
        validarUnicidad(correo, identificacion, id);
        usuario.setNombre(request.nombre().trim());
        usuario.setApellidos(request.apellidos().trim());
        usuario.setIdentificacion(identificacion);
        usuario.setCorreo(correo);
        usuario.setPais(request.pais());
        usuario.setCiudad(request.ciudad().trim());
        usuario.setDireccionResidencia(normalizarDireccion(request.direccionResidencia()));
        usuario.setTelefono(request.telefono().trim());
        return toResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public UsuarioAdminResponse asignarRol(UUID id, String nombreRol) {
        Usuario usuario = obtener(id);
        Rol rol = rolRepository.findByNombreIgnoreCase(nombreRol.trim())
                .orElseThrow(() -> new IllegalArgumentException("El rol seleccionado no existe."));
        boolean tipoCompatible = switch (rol.getNombre()) {
            case "CLIENTE" -> usuario instanceof Cliente;
            case "DISTRIBUIDOR" -> usuario instanceof Distribuidor;
            case "ANALISTA_DE_DOMINIOS" -> usuario instanceof AnalistaDominios;
            case "ANALISTA_DE_DISTRIBUIDORES" -> usuario instanceof AnalistaDistribuidores;
            case "ADMINISTRADOR_DE_USUARIOS" -> usuario instanceof AdministradorUsuarios;
            case "SOPORTE_TECNICO" -> usuario instanceof SoporteTecnico;
            default -> false;
        };
        if (!tipoCompatible) throw new IllegalArgumentException("El rol debe corresponder al tipo de usuario del registro.");
        usuario.setRol(rol);
        return toResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public void desactivar(UUID id) {
        Usuario usuario = obtener(id);
        usuario.setEstadoUsuario(EstadoUsuario.INACTIVO);
        usuarioRepository.save(usuario);
    }

    private Usuario obtener(UUID id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("No se encontró el usuario solicitado."));
    }

    private void validarUnicidad(String correo, String identificacion, UUID idActual) {
        usuarioRepository.findByCorreoIgnoreCase(correo)
                .filter(usuario -> !usuario.getIdUsuario().equals(idActual))
                .ifPresent(usuario -> { throw new ConflictoRegistroException("El correo ya está registrado."); });
        usuarioRepository.findByIdentificacion(identificacion)
                .filter(usuario -> idActual == null || !usuario.getIdUsuario().equals(idActual))
                .ifPresent(usuario -> {
                    throw new ConflictoRegistroException("La identificación ya está registrada.");
                });
    }

    private String normalizarDireccion(String direccion) {
        return direccion == null || direccion.isBlank() ? null : direccion.trim();
    }

    private UsuarioAdminResponse toResponse(Usuario usuario) {
        return new UsuarioAdminResponse(usuario.getIdUsuario(), usuario.getNombre(),
                usuario.getApellidos(), usuario.getIdentificacion(), usuario.getCorreo(),
                usuario.getPais(), usuario.getCiudad(), usuario.getDireccionResidencia(),
                usuario.getTelefono(), usuario.getRol() == null ? null : usuario.getRol().getNombre(), usuario.getEstadoUsuario(),
                usuario.getFechaRegistro());
    }
}
