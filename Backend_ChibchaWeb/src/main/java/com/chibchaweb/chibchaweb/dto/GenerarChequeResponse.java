package com.chibchaweb.chibchaweb.dto;

public record GenerarChequeResponse(
        ResumenDistribuidorResponse.Cheque cheque,
        boolean correoEnviado,
        String destinatarioCorreo,
        String detalleEnvio,
        String documentoXml
) {}
