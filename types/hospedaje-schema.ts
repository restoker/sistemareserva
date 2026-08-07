import { ZonedDateTime } from "@internationalized/date";
import z, { refine } from "zod";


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
    adelanto: z.number().min(1, 'El adelanto debe ser al menos 1'),
    huespedes: z.array(z.object({
        tipoHuesped: z.enum(['natural', 'empresa']),
        tipoDocumentoId: z.string(),
        numeroDocumento: z.string().min(8, 'El número de documento debe tener al menos 8 caracteres'),
        nombreCompleto: z.string().min(3, 'El nombre completo debe tener al menos 3 caracteres'),
        pais: z.string(),
        telefono: z.string().min(9, 'El número de teléfono debe tener exactamente 9 caracteres'),
        direccion: z.string().optional(),
        edad: z.number().optional(),
        genero: z.string().optional(),
        email: z.email().or(z.literal('')),
        saldo: z.number(),
        agenciaViaje: z.string().optional(),
        observaciones: z.string().optional(),
    })).min(1, 'Debe haber al menos un huesped'),
    fechaEntrada: z.string().or(z.date()),
    fechaSalida: z.string().or(z.date()),
    // horaEntrada: z.string(),
    // horaSalida: z.string(),
    estadia: z.enum(['definida', 'indefinida']).optional(),
    duracion: z.number().optional(),
    total: z.number().optional(),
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
});


export type HospedajeInput = z.input<typeof hospedajeSchema>;