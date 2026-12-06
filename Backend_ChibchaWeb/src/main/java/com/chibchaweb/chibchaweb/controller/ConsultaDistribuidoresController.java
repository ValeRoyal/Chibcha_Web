package com.chibchaweb.chibchaweb.controller;

import com.chibchaweb.chibchaweb.service.ConsultaDistribuidoresService;
import com.chibchaweb.chibchaweb.dto.DistribuidorResumenResponse;
import com.chibchaweb.chibchaweb.config.ModuloRequerido;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/analista/distribuidores")
@ModuloRequerido("ANALISTA_DE_DISTRIBUIDORES")
public class ConsultaDistribuidoresController {
    private final ConsultaDistribuidoresService service;

    public ConsultaDistribuidoresController(ConsultaDistribuidoresService service) {
        this.service = service;
    }

    @GetMapping
    public List<DistribuidorResumenResponse> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public DistribuidorResumenResponse consultar(@PathVariable UUID id) {
        return service.consultar(id);
    }
}
