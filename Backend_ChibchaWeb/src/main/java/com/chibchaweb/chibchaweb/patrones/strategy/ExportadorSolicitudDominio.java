package com.chibchaweb.chibchaweb.patrones.strategy;

import com.chibchaweb.chibchaweb.model.SolicitudDominio;
import com.chibchaweb.chibchaweb.model.enums.TipoSolicitudDominio;
import org.springframework.stereotype.Service;

@Service
public class ExportadorSolicitudDominio {
    private final EstrategiaXmlRegistro registro;
    private final EstrategiaXmlTransferencia transferencia;
    public ExportadorSolicitudDominio(EstrategiaXmlRegistro registro, EstrategiaXmlTransferencia transferencia) {
        this.registro = registro;
        this.transferencia = transferencia;
    }
    public String exportar(SolicitudDominio solicitud) {
        EstrategiaExportacionXmlSolicitud estrategia = solicitud.getTipo() == TipoSolicitudDominio.REGISTRO
                ? registro : transferencia;
        return "<?xml version=\"1.0\" encoding=\"UTF-8\"?>" + estrategia.exportar(solicitud);
    }
}
