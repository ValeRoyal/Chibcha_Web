package com.chibchaweb.chibchaweb.access;

import com.chibchaweb.chibchaweb.access.dto.DistribuidorResumenResponse;
import com.chibchaweb.chibchaweb.repository.DistribuidorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ConsultaDistribuidoresService {
    private final DistribuidorRepository repository;

    public ConsultaDistribuidoresService(DistribuidorRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<DistribuidorResumenResponse> listar() {
        return repository.findAll().stream().map(distribuidor -> {
            int cantidad = distribuidor.getCantidadDominiosAdministrados() == null
                    ? 0 : distribuidor.getCantidadDominiosAdministrados();
            var categoria = cantidad <= 100
                    ? com.chibchaweb.chibchaweb.model.enums.CategoriaDistribuidor.BASICO
                    : com.chibchaweb.chibchaweb.model.enums.CategoriaDistribuidor.PREMIUM;
            return new DistribuidorResumenResponse(distribuidor.getIdUsuario(), distribuidor.getNombre(),
                    distribuidor.getApellidos(), distribuidor.getIdentificacion(), distribuidor.getCorreo(),
                    cantidad, categoria.name(), categoria.obtenerPorcentajeComision());
        }).toList();
    }

    @Transactional(readOnly = true)
    public DistribuidorResumenResponse consultar(UUID id) {
        var distribuidor = repository.findById(id)
                .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("No se encontró el distribuidor."));
        int cantidad = distribuidor.getCantidadDominiosAdministrados() == null
                ? 0 : distribuidor.getCantidadDominiosAdministrados();
        var categoria = cantidad <= 100
                ? com.chibchaweb.chibchaweb.model.enums.CategoriaDistribuidor.BASICO
                : com.chibchaweb.chibchaweb.model.enums.CategoriaDistribuidor.PREMIUM;
        return new DistribuidorResumenResponse(distribuidor.getIdUsuario(), distribuidor.getNombre(),
                distribuidor.getApellidos(), distribuidor.getIdentificacion(), distribuidor.getCorreo(),
                cantidad, categoria.name(), categoria.obtenerPorcentajeComision());
    }
}
