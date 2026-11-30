import { ZonedDateTime } from "@internationalized/date";
import z, { refine } from "zod";

const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const hospedajeSchema = z.object({
    id: z.string().optional(),
    habitacionId: z.string(),
    numHuespedes: z.number().min(1, 'La cantidad de pasajeros debe ser al menos 1'),
    precioHabitacion: z.number().min(1, 'El precio de la habitación no puede ser negativo ni cero'),
    tipoPagoId: z.string().nonempty('El tipo de pago es requerido'),
    dataRange: z.object({
        start: z.custom<ZonedDateTime>(),
        end: z.custom<ZonedDateTime>(),
    }),
    adelanto: z.number().min(0, 'El adelanto debe ser mayor o igual a 0'),
    huespedes: z.array(z.object({
        tipoHuesped: z.enum(['natural', 'empresa']),
        tipoDocumentoId: z.string(),
        numeroDocumento: z.string().min(8, 'El número de documento debe tener al menos 8 caracteres'),
        nombreCompleto: z.string().min(3, 'El nombre completo debe tener al menos 3 caracteres'),
        pais: z.string(),
        paisResidencia: z.string().optional(),
        telefono: z.string().min(9, 'El número de teléfono debe tener exactamente 9 caracteres'),
        direccion: z.string().optional(),
        edad: z.number().optional(),
        genero: z.string().optional(),
        email: z.email().or(z.literal('')),
        saldo: z.number(),
        agenciaViaje: z.string().optional(),
        observaciones: z.string().optional(),
        ciudad: z.string().optional(),//nuevo
        procedencia: z.string().optional(),//nuevo
        destino: z.string().optional(),//nuevo
        motivoViaje: z.enum(['turismo', 'negocios', 'otro']).optional(),//nuevo
        medioTransporte: z.string().optional(),//nuevo
        fechaIngresoPais: z.union([z.date(), z.string()]).optional(),
        documentoAdjunto: z.any().optional(),
        firma: z.string().optional(),//nuevo
        firmaRecepcionista: z.string().optional(),//nuevo
    })).min(1, 'Debe haber al menos un huesped'),
    fechaEntrada: z.string().or(z.date()),
    fechaSalida: z.string().or(z.date()),
    // horaEntrada: z.string(),
    // horaSalida: z.string(),
    estadia: z.enum(['definida', 'indefinida']).optional(),
    duracion: z.number().optional(),
    total: z.number().optional(),
    tipoComprobantePagoId: z.string().optional(),
    clienteReservanteId: z.string().optional(),
    fechaEntradaNormlz: z.date().optional(),
    fechaSalidaNormlz: z.date().optional(),
    fromReserva: z.boolean().optional(),
    reservaId: z.string().optional(),
    incluyeTraslado: z.boolean().optional(),
    precioTraslado: z.number().optional(),
    tipoPagoTraslado: z.string().optional(),
    horaTraslado: z.custom<ZonedDateTime>().optional(),
    horaTrasladoNormlz: z.date().optional(),
    observacionesTraslado: z.string().optional(),
    // trasladoPagado: z.boolean().optional(),
    incluyeRuc: z.boolean().optional(),
    ruc: z.string().optional(),
    razonSocial: z.string().optional(),
    direccionFiscal: z.string().optional(),
    firma: z.string().optional(),
    firmaRecepcionista: z.string().optional(),
    fechaIngresoPais: z.date().optional(),
    // documentoAdjunto: z.any().optional(),
});


export type HospedajeInput = z.input<typeof hospedajeSchema>;