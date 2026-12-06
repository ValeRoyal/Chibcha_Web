package com.chibchaweb.chibchaweb.controller;

import com.chibchaweb.chibchaweb.dto.ActualizarUsuarioAdminRequest;
import com.chibchaweb.chibchaweb.dto.CrearUsuarioAdminRequest;
import com.chibchaweb.chibchaweb.service.GestionUsuariosAdminService;
import com.chibchaweb.chibchaweb.config.ModuloRequerido;
import com.chibchaweb.chibchaweb.dto.UsuarioAdminResponse;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/usuarios")
@ModuloRequerido("ADMINISTRADOR_DE_USUARIOS")
public class GestionUsuariosAdminController {
    private final GestionUsuariosAdminService service;

    public GestionUsuariosAdminController(GestionUsuariosAdminService service) {
        this.service = service;
    }

    @GetMapping
    public List<UsuarioAdminResponse> buscar(@RequestParam(required = false) String q) {
        return service.buscar(q);
    }

    @GetMapping("/{id}")
    public UsuarioAdminResponse consultar(@PathVariable UUID id) {
        return service.consultar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioAdminResponse crear(@Valid @RequestBody CrearUsuarioAdminRequest request) {
        return service.crear(request);
    }

    @PutMapping("/{id}")
    public UsuarioAdminResponse actualizar(@PathVariable UUID id,
                                            @Valid @RequestBody ActualizarUsuarioAdminRequest request) {
        return service.actualizar(id, request);
    }

    @PatchMapping("/{id}/rol")
    public UsuarioAdminResponse asignarRol(@PathVariable UUID id, @Valid @RequestBody AsignarRolRequest request) {
        return service.asignarRol(id, request.rol());
    }

    @PatchMapping("/{id}/desactivar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void desactivar(@PathVariable UUID id) {
        service.desactivar(id);
    }

    public record AsignarRolRequest(@jakarta.validation.constraints.NotBlank String rol) {}
}
