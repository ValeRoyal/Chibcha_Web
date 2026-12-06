package com.chibchaweb.chibchaweb.service;

import com.chibchaweb.chibchaweb.dto.DistribuidorResumenResponse;
import com.chibchaweb.chibchaweb.dto.ResumenDistribuidorResponse;

import com.chibchaweb.chibchaweb.model.actores.Distribuidor;
import com.chibchaweb.chibchaweb.repository.ChequePagoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.YearMonth;
import java.util.List;

@Service
public class ConsultaDistribuidorService {
    private final ChequePagoRepository cheques;
    private final GestionChequesDistribuidorService gestionCheques;

    public ConsultaDistribuidorService(ChequePagoRepository cheques,
                                       GestionChequesDistribuidorService gestionCheques) {
        this.cheques = cheques;
        this.gestionCheques = gestionCheques;
    }

    @Transactional(readOnly = true)
    public ResumenDistribuidorResponse consultar(Distribuidor distribuidor) {
        int cantidad = distribuidor.getCantidadDominiosAdministrados() == null ? 0 : distribuidor.getCantidadDominiosAdministrados();
        var categoria = cantidad <= 100 ? com.chibchaweb.chibchaweb.model.enums.CategoriaDistribuidor.BASICO
                : com.chibchaweb.chibchaweb.model.enums.CategoriaDistribuidor.PREMIUM;
        var datos = new DistribuidorResumenResponse(distribuidor.getIdUsuario(), distribuidor.getNombre(),
                distribuidor.getApellidos(), distribuidor.getIdentificacion(), distribuidor.getCorreo(),
                cantidad, categoria.name(), categoria.obtenerPorcentajeComision());
        List<ResumenDistribuidorResponse.Cheque> recibos = cheques
                .findByDistribuidor_IdUsuarioOrderByFechaGeneracionDesc(distribuidor.getIdUsuario()).stream()
                .map(c -> new ResumenDistribuidorResponse.Cheque(c.getIdCheque(), c.getDocumentoGenerado(),
                        c.getEstadoEnvio(), c.getFechaGeneracion(), c.getPeriodoPago(), c.getValor())).toList();
        var liquidacion = gestionCheques.calcularLiquidacion(distribuidor, YearMonth.now());
        return new ResumenDistribuidorResponse(datos, recibos, liquidacion);
    }
}
