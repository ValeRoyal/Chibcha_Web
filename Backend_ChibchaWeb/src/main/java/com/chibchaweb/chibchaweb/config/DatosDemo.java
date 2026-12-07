package com.chibchaweb.chibchaweb.config;

import com.chibchaweb.chibchaweb.service.CodificadorContrasenias;

import com.chibchaweb.chibchaweb.model.*;
import com.chibchaweb.chibchaweb.model.actores.*;
import com.chibchaweb.chibchaweb.model.enums.*;
import com.chibchaweb.chibchaweb.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.Locale;
import java.util.Optional;

@Configuration
@ConditionalOnProperty(name = "app.demo-data.enabled", havingValue = "true")
public class DatosDemo {
    public static final String CLAVE_DEMO = "ChibchaDemo2026!";


    //Apliarlo al script para la población de la db

    @Bean
    @Order(2)
    CommandLineRunner poblarDatosDemo(UsuarioRepository usuarios, RolRepository roles,
                                      DominioRepository dominios, TarjetaRepository tarjetas,
                                      SolicitudDominioRepository solicitudes, ReciboRepository recibos,
                                      PagoRepository pagos, TicketRepository tickets,
                                      ChequePagoRepository cheques,
                                      EntradaHistorialTicketRepository historialRepository,
                                      TokenRecuperacionRepository tokens,
                                      CodificadorContrasenias codificador) {
        return args -> {
            Rol rolCliente = roles.findByNombreIgnoreCase("CLIENTE").orElseThrow();
            Cliente cliente = prepararClienteDemo(usuarios, rolCliente, codificador);
            if (dominios.findByNombreIgnoreCase("tienda-demo.example").isPresent()) return;
            Rol rolDistribuidor = roles.findByNombreIgnoreCase("DISTRIBUIDOR").orElseThrow();
            Rol rolAnalistaDominios = roles.findByNombreIgnoreCase("ANALISTA_DE_DOMINIOS").orElseThrow();
            Rol rolAnalistaDistribuidores = roles.findByNombreIgnoreCase("ANALISTA_DE_DISTRIBUIDORES").orElseThrow();
            Rol rolAdministrador = roles.findByNombreIgnoreCase("ADMINISTRADOR_DE_USUARIOS").orElseThrow();
            Rol rolSoporte = roles.findByNombreIgnoreCase("SOPORTE_TECNICO").orElseThrow();
            Distribuidor distribuidor = obtenerUsuario(usuarios, "distribuidor.demo@chibchaweb.local", Distribuidor.class, rolDistribuidor,
                    () -> new Distribuidor("Carlos", "Ramírez", "DEMO-DIS-001", "distribuidor.demo@chibchaweb.local",
                            codificador.codificar(CLAVE_DEMO), 170, "Tunja", "Carrera 9 # 10-20", "3101234567", rolDistribuidor));
            distribuidor.setCantidadDominiosAdministrados(12);
            distribuidor = usuarios.save(distribuidor) instanceof Distribuidor guardado ? guardado : distribuidor;
            obtenerUsuario(usuarios, "analista.dominios.demo@chibchaweb.local", AnalistaDominios.class, rolAnalistaDominios,
                    () -> new AnalistaDominios("Daniela", "Pardo", "DEMO-AND-001",
                            "analista.dominios.demo@chibchaweb.local", codificador.codificar(CLAVE_DEMO), 170, "Bogotá", null,
                            "3201234567", rolAnalistaDominios));
            obtenerUsuario(usuarios, "analista.distribuidores.demo@chibchaweb.local", AnalistaDistribuidores.class, rolAnalistaDistribuidores,
                    () -> new AnalistaDistribuidores("Valeria", "Aguilar", "DEMO-AND-002",
                            "analista.distribuidores.demo@chibchaweb.local", codificador.codificar(CLAVE_DEMO), 170, "Bogotá", null,
                            "3201234568", rolAnalistaDistribuidores));
            obtenerUsuario(usuarios, "admin.demo@chibchaweb.local", AdministradorUsuarios.class, rolAdministrador,
                    () -> new AdministradorUsuarios("Camila", "Torres", "DEMO-ADM-001",
                            "admin.demo@chibchaweb.local", codificador.codificar(CLAVE_DEMO), 170, "Bogotá", null,
                            "3201234569", rolAdministrador));
            SoporteTecnico soporte = obtenerUsuario(usuarios, "soporte.demo@chibchaweb.local", SoporteTecnico.class, rolSoporte,
                    () -> new SoporteTecnico("Laura", "Gómez", "DEMO-SOP-001",
                            "soporte.demo@chibchaweb.local", codificador.codificar(CLAVE_DEMO), 170, "Bogotá", null,
                            "3201234570", rolSoporte));

            TarjetaVisa visa = tarjetas.save(new TarjetaVisa("************4242", cliente.getNombre() + " " + cliente.getApellidos(), YearMonth.now().plusYears(2), cliente));
            TarjetaMastercard mastercard = tarjetas.save(new TarjetaMastercard("************4444", cliente.getNombre() + " " + cliente.getApellidos(), YearMonth.now().plusYears(3), cliente));
            TarjetaDiners diners = tarjetas.save(new TarjetaDiners("************5904", cliente.getNombre() + " " + cliente.getApellidos(), YearMonth.now().plusYears(1), cliente));
            Dominio tienda = dominios.save(new Dominio("tienda-demo.example", LocalDate.now().minusMonths(8),
                    PeriodicidadPago.ANUAL, TipoPlanHosting.ORO, PlataformaServidor.UNIX,
                    LocalDate.now().plusMonths(4), cliente, visa));
            dominios.save(new Dominio("portafolio-demo.example", LocalDate.now().minusMonths(3),
                    PeriodicidadPago.MENSUAL, TipoPlanHosting.PLATA, PlataformaServidor.WINDOWS,
                    LocalDate.now().plusDays(12), cliente, mastercard));
            solicitudes.save(new SolicitudDominio(cliente, dominios.findByNombreIgnoreCase("portafolio-demo.example").orElseThrow(),
                    EstadoSolicitudDominio.ACEPTADA, LocalDateTime.now().minusDays(8), TipoSolicitudDominio.REGISTRO));
            Dominio transferencia = dominios.save(new Dominio("sitio-transferencia.example",
                    LocalDate.now().minusYears(1), PeriodicidadPago.ANUAL, TipoPlanHosting.PLATINO,
                    PlataformaServidor.UNIX, LocalDate.now().plusMonths(2), cliente, diners));
            solicitudes.save(new SolicitudDominio(cliente, tienda, EstadoSolicitudDominio.ACEPTADA,
                    LocalDateTime.now().minusDays(20), TipoSolicitudDominio.REGISTRO));
            solicitudes.save(new SolicitudDominio(cliente, transferencia, EstadoSolicitudDominio.EN_PROCESO,
                    LocalDateTime.now().minusDays(1), TipoSolicitudDominio.TRANSFERENCIA));

            Recibo pagado = recibos.save(new Recibo("Hosting anual · tienda-demo.example", tienda, cliente,
                    EstadoPago.PAGADO, LocalDateTime.now().minusDays(18), PeriodicidadPago.ANUAL,
                    new BigDecimal("189900.00")));
            Recibo pendiente = recibos.save(new Recibo("Renovación · tienda-demo.example", tienda, cliente,
                    EstadoPago.PENDIENTE, LocalDateTime.now().minusDays(2), PeriodicidadPago.ANUAL,
                    new BigDecimal("189900.00")));
            pagos.save(new Pago(EstadoPago.PAGADO, LocalDateTime.now().minusDays(18), pagado,
                    "DEMO-PAY-0001", pagado.getValor()));
            pagos.save(new Pago(EstadoPago.PENDIENTE, LocalDateTime.now().minusDays(2), pendiente,
                    "DEMO-PAY-0002", pendiente.getValor()));

            Ticket ticket = tickets.save(new Ticket("Correo del dominio no recibe mensajes",
                    "El buzón asociado al dominio dejó de recibir mensajes desde ayer.",
                    EstadoTicket.EN_PROCESO, LocalDateTime.now().minusDays(1), LocalDateTime.now().minusHours(3),
                    NivelSoporte.SOPORTE_TECNICO, PrioridadTicket.ALTA, cliente));
            tickets.save(ticket);
            historialRepository.save(new EntradaHistorialTicket(cliente,
                    "El cliente reporta que los correos dejaron de llegar.",
                    LocalDateTime.now().minusDays(1), TipoEntradaTicket.DIAGNOSTICO, ticket));
            historialRepository.save(new EntradaHistorialTicket(soporte,
                    "Estamos revisando los registros de correo del dominio.",
                    LocalDateTime.now().minusHours(3), TipoEntradaTicket.COMENTARIO, ticket));
            Ticket ticketAdmin = tickets.save(new Ticket("Solicitud de cambio de titularidad",
                    "Se requiere validar los documentos para actualizar la información del titular.",
                    EstadoTicket.ABIERTO, LocalDateTime.now().minusHours(5), LocalDateTime.now().minusHours(5),
                    NivelSoporte.ADMINISTRADOR_DE_USUARIOS, PrioridadTicket.MEDIA, cliente));
            ticketAdmin.setCategoria("Dominios");
            tickets.save(ticketAdmin);
            historialRepository.save(new EntradaHistorialTicket(cliente,
                    "Solicito actualizar los datos del titular de mi dominio.",
                    LocalDateTime.now().minusHours(5), TipoEntradaTicket.COMENTARIO, ticketAdmin));
            cheques.save(new ChequePago("DEMO-CHEQUE-0001.pdf", EstadoEnvioCheque.PENDIENTE,
                    LocalDateTime.now().minusDays(4), YearMonth.now().minusMonths(1),
                    new BigDecimal("42000.00"), distribuidor));
            try {
                byte[] tokenDemo = java.security.MessageDigest.getInstance("SHA-256")
                        .digest("DEMO-EXPIRADO-NO-UTILIZABLE".getBytes(java.nio.charset.StandardCharsets.UTF_8));
                TokenRecuperacion expirado = new TokenRecuperacion(java.util.HexFormat.of().formatHex(tokenDemo),
                        LocalDateTime.now().minusDays(2), LocalDateTime.now().minusDays(2).plusHours(1), cliente);
                expirado.setUsado(true);
                tokens.save(expirado);
            } catch (java.security.NoSuchAlgorithmException error) {
                throw new IllegalStateException("No se pudo preparar el dato de token de demostración.", error);
            }
        };
    }

    private <T extends Usuario> T obtenerUsuario(UsuarioRepository usuarios, String correo,
                                                  Class<T> tipo, Rol rol, java.util.function.Supplier<T> nuevo) {
        T usuario = usuarios.findByCorreoIgnoreCase(correo).map(tipo::cast).orElseGet(nuevo);
        usuario.setRol(rol);
        return tipo.cast(usuarios.save(usuario));
    }

    private Cliente prepararClienteDemo(UsuarioRepository usuarios, Rol rolCliente,
                                         CodificadorContrasenias codificador) {
        Optional<Usuario> existente = usuarios.findByCorreoIgnoreCase("valearpawork5@gmail.com")
                .or(() -> usuarios.findByCorreoIgnoreCase("cliente.demo@chibchaweb.local"));
        Cliente cliente = existente.map(Cliente.class::cast).orElseGet(() -> new Cliente(
                "Valeria", "Aguilar", "DEMO-CLI-001", "valearpawork5@gmail.com",
                codificador.codificar(CLAVE_DEMO), 170, "Bogotá", "Calle 12 # 34-56", "3001234567", rolCliente));
        cliente.setNombre("Valeria");
        cliente.setApellidos("Aguilar");
        cliente.setCorreo("valearpawork5@gmail.com");
        cliente.setRol(rolCliente);
        return usuarios.save(cliente);
    }
}
