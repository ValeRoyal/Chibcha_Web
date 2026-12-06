package com.chibchaweb.chibchaweb.service;

import com.chibchaweb.chibchaweb.dto.ResumenDistribuidorResponse;
import com.chibchaweb.chibchaweb.model.ChequePago;
import com.chibchaweb.chibchaweb.model.actores.Distribuidor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class GeneradorDocumentosChequeService {
    private static final DateTimeFormatter FECHA_HORA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    public byte[] generarPdf(ChequePago cheque, Distribuidor distribuidor,
                           ResumenDistribuidorResponse.LiquidacionActual liquidacion) {
        String codigo = codigoCheque(cheque);
        String beneficiario = distribuidor.getNombre() + " " + distribuidor.getApellidos();
        String idDistribuidor = distribuidor.getIdentificacion() != null
                ? distribuidor.getIdentificacion()
                : distribuidor.getIdUsuario().toString();
        String periodo = String.valueOf(cheque.getPeriodoPago());
        String fecha = cheque.getFechaGeneracion() == null ? "-" : FECHA_HORA.format(cheque.getFechaGeneracion());
        String valor = formatearCop(cheque.getValor());
        String porcentaje = liquidacion.porcentajeComision().multiply(new BigDecimal("100")).intValue() + " %";
        String montoBase = formatearCop(liquidacion.montoBase());

        StringBuilder stream = new StringBuilder();
        // Encabezado visual ChibchaWeb
        stream.append("0.208 0.282 0.227 rg\n");
        stream.append("48 730 499 58 re f\n");
        stream.append("0.97 0.97 0.95 rg\n");
        appendText(stream, "F2", 18, 66, 760, "ChibchaWeb");
        appendText(stream, "F1", 10, 66, 743, "Servicios de dominios y alojamiento web");
        appendText(stream, "F2", 11, 410, 756, codigo);

        // Titulo del comprobante
        stream.append("0.42 0.12 0.21 rg\n");
        appendText(stream, "F2", 14, 48, 696, "COMPROBANTE DE PAGO DE COMISIONES (CHEQUE)");
        stream.append("0.208 0.282 0.227 RG 1.5 w 48 686 m 547 686 l S\n");

        // Bloque de datos del beneficiario y liquidacion
        stream.append("0.17 0.17 0.15 rg\n");
        int y = 656;
        y = appendRow(stream, y, "Documento generado:", cheque.getDocumentoGenerado());
        y = appendRow(stream, y, "Identificador del cheque:", codigo);
        y = appendRow(stream, y, "Fecha de generacion:", fecha);
        y = appendRow(stream, y, "Periodo de pago:", periodo);
        y = appendRow(stream, y, "Estado de envio:", cheque.getEstadoEnvio().name());
        y = appendRow(stream, y, "Distribuidor beneficiario:", beneficiario);
        y = appendRow(stream, y, "Identificacion:", idDistribuidor);
        y = appendRow(stream, y, "Correo electronico:", distribuidor.getCorreo());
        y = appendRow(stream, y, "Categoria aplicada:", liquidacion.categoria());
        y = appendRow(stream, y, "Dominios administrados:", String.valueOf(liquidacion.dominiosActivos()));
        y = appendRow(stream, y, "Monto base de comision:", montoBase);
        y = appendRow(stream, y, "Porcentaje de comision:", porcentaje);

        // Recuadro destacado con el valor total
        int boxY = y - 28;
        stream.append("0.945 0.953 0.925 rg\n");
        stream.append("48 ").append(boxY).append(" 499 44 re f\n");
        stream.append("0.208 0.282 0.227 RG 1 w 48 ").append(boxY).append(" 499 44 re S\n");
        stream.append("0.17 0.17 0.15 rg\n");
        appendText(stream, "F2", 12, 64, boxY + 17, "VALOR TOTAL DEL CHEQUE:");
        stream.append("0.208 0.282 0.227 rg\n");
        appendText(stream, "F2", 15, 340, boxY + 16, valor);

        // Nota al pie
        stream.append("0.42 0.435 0.39 rg\n");
        appendText(stream, "F1", 9, 48, 86,
                "Documento emitido automaticamente por ChibchaWeb. El comprobante PDF y su respaldo XML");
        appendText(stream, "F1", 9, 48, 72,
                "reflejan la liquidacion calculada por el sistema para el distribuidor indicado.");

        byte[] contentBytes = stream.toString().getBytes(StandardCharsets.ISO_8859_1);
        return construirPdfValido(contentBytes);
    }

    public byte[] generarXml(ChequePago cheque, Distribuidor distribuidor,
                           ResumenDistribuidorResponse.LiquidacionActual liquidacion) {
        String codigo = codigoCheque(cheque);
        String xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
                + "<chequePago id=\"" + escaparXml(codigo)
                + "\" uuid=\"" + escaparXml(String.valueOf(cheque.getIdCheque()))
                + "\" periodo=\"" + escaparXml(String.valueOf(cheque.getPeriodoPago())) + "\">\n"
                + "  <documento>" + escaparXml(cheque.getDocumentoGenerado()) + "</documento>\n"
                + "  <fechaGeneracion>" + escaparXml(String.valueOf(cheque.getFechaGeneracion())) + "</fechaGeneracion>\n"
                + "  <estadoEnvio>" + escaparXml(cheque.getEstadoEnvio().name()) + "</estadoEnvio>\n"
                + "  <distribuidor>\n"
                + "    <id>" + escaparXml(String.valueOf(distribuidor.getIdUsuario())) + "</id>\n"
                + "    <identificacion>" + escaparXml(distribuidor.getIdentificacion()) + "</identificacion>\n"
                + "    <nombre>" + escaparXml(distribuidor.getNombre() + " " + distribuidor.getApellidos()) + "</nombre>\n"
                + "    <correo>" + escaparXml(distribuidor.getCorreo()) + "</correo>\n"
                + "    <categoria>" + escaparXml(liquidacion.categoria()) + "</categoria>\n"
                + "    <dominiosAdministrados>" + liquidacion.dominiosActivos() + "</dominiosAdministrados>\n"
                + "  </distribuidor>\n"
                + "  <liquidacion>\n"
                + "    <montoBase>" + liquidacion.montoBase().toPlainString() + "</montoBase>\n"
                + "    <porcentajeComision>" + liquidacion.porcentajeComision().toPlainString() + "</porcentajeComision>\n"
                + "    <valorTotal moneda=\"COP\">" + cheque.getValor().toPlainString() + "</valorTotal>\n"
                + "  </liquidacion>\n"
                + "</chequePago>\n";
        return xml.getBytes(StandardCharsets.UTF_8);
    }

    public String codigoCheque(ChequePago cheque) {
        String id = cheque.getIdCheque() == null ? "000000" : cheque.getIdCheque().toString();
        return "CHQ-" + id.substring(0, Math.min(6, id.length())).toUpperCase(Locale.ROOT);
    }

    private int appendRow(StringBuilder stream, int y, String label, String value) {
        appendText(stream, "F2", 10.5f, 48, y, label);
        appendText(stream, "F1", 10.5f, 220, y, value == null ? "-" : value);
        return y - 24;
    }

    private void appendText(StringBuilder stream, String font, float size, int x, int y, String text) {
        stream.append("BT /").append(font).append(' ').append(size).append(" Tf ")
                .append(x).append(' ').append(y).append(" Td (")
                .append(escaparPdf(text)).append(") Tj ET\n");
    }

    private byte[] construirPdfValido(byte[] contentBytes) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        List<Integer> offsets = new ArrayList<>();
        escribirAscii(out, "%PDF-1.4\n%\u00E2\u00E3\u00CF\u00D3\n");

        offsets.add(out.size());
        escribirAscii(out, "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

        offsets.add(out.size());
        escribirAscii(out, "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

        offsets.add(out.size());
        escribirAscii(out, "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] "
                + "/Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n");

        offsets.add(out.size());
        escribirAscii(out, "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica "
                + "/Encoding /WinAnsiEncoding >>\nendobj\n");

        offsets.add(out.size());
        escribirAscii(out, "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold "
                + "/Encoding /WinAnsiEncoding >>\nendobj\n");

        offsets.add(out.size());
        escribirAscii(out, "6 0 obj\n<< /Length " + contentBytes.length + " >>\nstream\n");
        out.writeBytes(contentBytes);
        escribirAscii(out, "\nendstream\nendobj\n");

        int xrefOffset = out.size();
        escribirAscii(out, "xref\n0 " + (offsets.size() + 1) + "\n");
        escribirAscii(out, "0000000000 65535 f \n");
        for (int offset : offsets) {
            escribirAscii(out, String.format(Locale.ROOT, "%010d 00000 n \n", offset));
        }
        escribirAscii(out, "trailer\n<< /Size " + (offsets.size() + 1) + " /Root 1 0 R >>\n"
                + "startxref\n" + xrefOffset + "\n%%EOF\n");
        return out.toByteArray();
    }

    private void escribirAscii(ByteArrayOutputStream out, String text) {
        out.writeBytes(text.getBytes(StandardCharsets.ISO_8859_1));
    }

    private String escaparPdf(String text) {
        if (text == null) return "";
        String sanitized = text.replace("\r", " ").replace("\n", " ");
        return sanitized.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)");
    }

    private String escaparXml(String text) {
        if (text == null) return "";
        return text.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&apos;");
    }

    private String formatearCop(BigDecimal amount) {
        NumberFormat cop = NumberFormat.getCurrencyInstance(Locale.of("es", "CO"));
        cop.setMaximumFractionDigits(0);
        return cop.format(amount == null ? BigDecimal.ZERO : amount) + " COP";
    }
}
