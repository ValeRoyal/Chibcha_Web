package com.chibchaweb.chibchaweb.patrones.factory;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.YearMonth;
import java.util.List;
import java.util.Locale;

@Component
public class CreatorCorreoChequeDistribuidor
        extends CreatorGestorEnvioCorreo<CreatorCorreoChequeDistribuidor.DatosChequeCorreo> {

    public CreatorCorreoChequeDistribuidor(ServicioCorreo servicioCorreo) {
        super(servicioCorreo);
    }

    @Override
    protected ProductCorreo crearCorreo(DatosChequeCorreo datos) {
        NumberFormat cop = NumberFormat.getCurrencyInstance(Locale.of("es", "CO"));
        cop.setMaximumFractionDigits(0);
        String valorFormateado = cop.format(datos.valor()) + " COP";
        int porcentaje = datos.porcentajeComision().multiply(new BigDecimal("100")).intValue();

        String asunto = "ChibchaWeb · Cheque de comisiones " + datos.codigoCheque()
                + " (" + datos.periodo() + ")";
        String cuerpo = "Hola " + datos.nombreDistribuidor() + ",\n\n"
                + "Se ha generado tu comprobante de pago de comisiones (cheque) correspondiente al periodo "
                + datos.periodo() + ".\n\n"
                + "Resumen del cheque:\n"
                + "- Código del cheque: " + datos.codigoCheque() + "\n"
                + "- Categoría aplicada: " + datos.categoria() + " (" + porcentaje + "%)\n"
                + "- Dominios administrados: " + datos.dominiosAdministrados() + "\n"
                + "- Valor liquidado: " + valorFormateado + "\n\n"
                + "Adjuntamos el comprobante en formato PDF y el respaldo estructurado en XML.\n\n"
                + "Atentamente,\n"
                + "Equipo de Distribuidores · ChibchaWeb";

        return new CorreoChequeDistribuidor(
                datos.destinatario(),
                asunto,
                cuerpo,
                List.of(datos.adjuntoPdf(), datos.adjuntoXml())
        );
    }

    public record DatosChequeCorreo(
            String destinatario,
            String nombreDistribuidor,
            String codigoCheque,
            YearMonth periodo,
            String categoria,
            int dominiosAdministrados,
            BigDecimal porcentajeComision,
            BigDecimal valor,
            ArchivoAdjunto adjuntoPdf,
            ArchivoAdjunto adjuntoXml
    ) {}
}
