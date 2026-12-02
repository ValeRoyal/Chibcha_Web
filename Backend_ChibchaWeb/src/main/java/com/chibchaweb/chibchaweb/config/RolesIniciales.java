package com.chibchaweb.chibchaweb.config;

import com.chibchaweb.chibchaweb.model.Rol;
import com.chibchaweb.chibchaweb.repository.RolRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import java.util.Map;
import java.util.List;

@Configuration
public class RolesIniciales {
    @Bean
    @Order(1)
    CommandLineRunner crearRolesBase(RolRepository repository) {
        return args -> {
            Map<String, List<String>> roles = Map.of(
                    "CLIENTE", List.of("CLIENTE", "PERFIL"),
                    "DISTRIBUIDOR", List.of("DISTRIBUIDOR", "PERFIL"),
                    "ANALISTA_DE_DOMINIOS", List.of("ANALISTA_DE_DOMINIOS", "PERFIL"),
                    "ANALISTA_DE_DISTRIBUIDORES", List.of("ANALISTA_DE_DISTRIBUIDORES", "PERFIL"),
                    "ADMINISTRADOR_DE_USUARIOS", List.of("ADMINISTRADOR_DE_USUARIOS", "CLIENTE",
                            "DISTRIBUIDOR", "ANALISTA_DE_DOMINIOS", "ANALISTA_DE_DISTRIBUIDORES",
                            "SOPORTE_TECNICO", "PERFIL"),
                    "SOPORTE_TECNICO", List.of("SOPORTE_TECNICO", "PERFIL")
            );
            roles.forEach((nombre, modulos) -> {
                Rol rol = repository.findByNombreIgnoreCase(nombre).orElseGet(() -> new Rol(nombre));
                modulos.stream().filter(modulo -> !rol.permite(modulo)).forEach(rol::agregarPermiso);
                repository.save(rol);
            });
        };
    }
}
