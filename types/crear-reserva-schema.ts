import z from 'zod';
import type { ZonedDateTime } from '@internationalized/date';

export const crearReservaSchema = z.object({
    id: z.uuid().optional(),
    dataRange: z.object({
        start: z.custom<ZonedDateTime>(),
        end: z.custom<ZonedDateTime>(),
    }),
    habitacionId: z.string(),
    precioHabitacion: z.number().min(1, 'El precio de la habitación no puede ser negativo ni cero'),
    tipoDocumentoId: z.uuid('El tipo de documento es requerido'),
    tipoPagoId: z.uuid('El tipo de pago es requerido'),
    total: z.number(),
    numeroDocumento: z.string().min(8, 'El número de documento debe tener al menos 8 caracteres'),
    nombreCompleto: z.string(),
    precioRecojo: z.number().refine((value) => {
        if (!value) return true;
        if (value <= 0) {
            return false;
        }
        return true;
    }, { message: 'El precio de recojo debe ser mayor a 0' }),
    telefono: z.coerce.number().refine((value) => {
        const phoneNumber = value.toString();
        if (phoneNumber.length === 9 && phoneNumber.startsWith('9')) {
            return true;
        } else {
            return false;
        }
    }, { message: 'Ingrese un número de teléfono válido de 9 dígitos que empiece con 9' }),
    adelanto: z.number(),
    indice: z.number().optional(),
    email: z.email().or(z.literal('')),
    direccion: z.string().optional(),
    observation: z.string().optional(),
    agenciaViaje: z.string().optional(),
    fechaEntrada: z.date().optional(),
    fechaSalida: z.date().optional(),
    horaRecojoNormlz: z.date().optional(),
    duracion: z.number().optional(),
    color: z.string().optional(),
    horaRecojo: z.custom<ZonedDateTime>().optional(),
    cancelado: z.boolean().default(false).optional(),
    precioAcordado: z.number().optional(),
    esConRecojo: z.boolean().optional().default(false),
    /*soloTraslado: z.boolean().optional().default(false), */
    servicioMobilidad: z.enum(['recojo', 'traslado', 'ambos']).optional(),
    totalReingreso: z.number().optional(),
    duracionReingreso: z.number().optional(),
    // recojoPagado: z.boolean().optional(),
    tipoPagoRecojoId: z.string().optional(),
    conTraslado: z.boolean().optional(),
    esConReingreso: z.boolean().optional(),
    recojoReingreso: z.boolean().optional(),
    // soloTrasladoReingreso: z.boolean().optional().default(false),
    dataRangeReingreso: z.object({
        start: z.custom<ZonedDateTime>(),
        end: z.custom<ZonedDateTime>(),
    }).optional(),
    fechaEntradaReingreso: z.date().optional(),
    fechaSalidaReingreso: z.date().optional(),
    habitacionIdReingreso: z.string().optional(),
    precioHabitacionReingreso: z.number().optional(),
    adelantoReingreso: z.number().optional(),
    horaRecojoReingreso: z.custom<ZonedDateTime>().optional(),
    horaRecojoReingresoNormlz: z.date().optional(),
    /* conTrasladoReingreso: z.boolean().optional().default(false), */
    servicioMobilidadReingreso: z.enum(['recojo', 'traslado', 'ambos']).optional(),
    // incluyeTrasladoReingreso: z.boolean().optional(),
    precioRecojoReingreso: z.number().optional(),
    tipoPagoRecojoReingresoId: z.string().optional(),
    observacionReingreso: z.string().optional(),
    reingresoId: z.string().optional(),
}).refine((data) => {
    if (data.esConReingreso) {
        return data.habitacionIdReingreso !== undefined && data.habitacionIdReingreso !== '';
    }
    if (data.esConRecojo === false) {
        return data.horaRecojo === undefined || data.horaRecojo === null;
    }
    if (data.recojoReingreso === true) {
        return data.horaRecojoReingreso !== undefined && data.horaRecojoReingreso !== null;
    }
    return true;
}, {
    message: 'Llene todos los campos requeridos',
    path: ['horaRecojo', 'horaRecojoReingreso'],
});

export type CrearReservaInput = z.input<typeof crearReservaSchema>;


