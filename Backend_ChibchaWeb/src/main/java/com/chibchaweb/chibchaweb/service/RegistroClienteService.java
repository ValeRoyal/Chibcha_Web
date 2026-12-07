package com.chibchaweb.chibchaweb.service;

import com.chibchaweb.chibchaweb.exception.ConflictoRegistroException;
import com.chibchaweb.chibchaweb.dto.RegistroClienteRequest;

import com.chibchaweb.chibchaweb.model.actores.Cliente;
import com.chibchaweb.chibchaweb.repository.UsuarioRepository;
import com.chibchaweb.chibchaweb.repository.RolRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class RegistroClienteService {
    private final UsuarioRepository usuarioRepository;
    private final CodificadorContrasenias passwordEncoder;
    private final RolRepository rolRepository;
    private final LimitadorRegistroService limitadorRegistro;

    public RegistroClienteService(UsuarioRepository usuarioRepository, CodificadorContrasenias passwordEncoder,
                                  RolRepository rolRepository) {
        this(usuarioRepository, passwordEncoder, rolRepository, new LimitadorRegistroService(30, 30));
    }

    @Autowired
    public RegistroClienteService(UsuarioRepository usuarioRepository, CodificadorContrasenias passwordEncoder,
                                  RolRepository rolRepository, LimitadorRegistroService limitadorRegistro) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.rolRepository = rolRepository;
        this.limitadorRegistro = limitadorRegistro;
    }

    @Transactional
    public void registrar(RegistroClienteRequest request) {
        limitadorRegistro.validarYRegistrarIntento();
        String correo = request.correo().trim().toLowerCase(Locale.ROOT);
        String identificacion = request.identificacion().trim();
        if (usuarioRepository.existsByCorreoIgnoreCase(correo)) {
            throw new ConflictoRegistroException("El correo ya está registrado.");
        }
        if (usuarioRepository.existsByIdentificacion(identificacion)) {
            throw new ConflictoRegistroException("La identificación ya está registrada.");
        }

        Cliente cliente = new Cliente(
                request.nombre().trim(),
                request.apellidos().trim(),
                identificacion,
                correo,
                passwordEncoder.codificar(request.contrasenia()),
                request.pais(),
                request.ciudad().trim(),
                request.direccionResidencia() == null || request.direccionResidencia().isBlank()
                        ? null : request.direccionResidencia().trim(),
                request.telefono().trim(), rolRepository.findByNombreIgnoreCase("CLIENTE")
                        .orElseThrow(() -> new IllegalStateException("No existe el rol CLIENTE."))
        );
        usuarioRepository.save(cliente);
    }
}
