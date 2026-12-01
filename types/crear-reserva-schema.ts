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
    numeroDocumento: z.string().min(2, 'El número de documento debe tener al menos 2 caracteres'),
    nombreCompleto: z.string(),
    precioRecojo: z.number().min(0, 'El precio de recojo no puede ser negativo'),
    telefono: z.coerce.number().refine((value) => {
        const phoneNumber = value.toString();
        if (phoneNumber.length === 9 && phoneNumber.startsWith('9')) {
            return true;
        } else {
            return false;
        }
    }, { message: 'Ingrese un número de teléfono válido de 9 dígitos que empiece con 9' }),
    adelanto: z.number().min(0, 'El adelanto debe ser mayor o igual a 0'),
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
    comprobantePagoId: z.string().optional(),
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
    precioRecojoReingreso: z.number().min(0, 'El precio de recojo de reingreso no puede ser negativo').optional(),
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
}).superRefine((data, ctx) => {
    const tieneRecojoOTraslado =
        data.esConRecojo === true ||
        (data.esConRecojo !== false && Boolean(data.servicioMobilidad || data.conTraslado));

    if (tieneRecojoOTraslado) {
        if (data.precioRecojo === undefined || data.precioRecojo === null || data.precioRecojo <= 0) {
            ctx.addIssue({
                code: 'custom',
                message: 'El precio de recojo o traslado debe ser diferente de 0',
                path: ['precioRecojo'],
            });
        }
    }

    const tieneReingreso =
        data.esConReingreso === true ||
        (data.esConReingreso !== false &&
            Boolean(data.recojoReingreso || data.servicioMobilidadReingreso || data.habitacionIdReingreso));

    const tieneRecojoOTrasladoReingreso =
        data.recojoReingreso === true ||
        (data.recojoReingreso !== false && Boolean(data.servicioMobilidadReingreso));

    if (tieneReingreso && tieneRecojoOTrasladoReingreso) {
        if (
            data.precioRecojoReingreso === undefined ||
            data.precioRecojoReingreso === null ||
            data.precioRecojoReingreso <= 0
        ) {
            ctx.addIssue({
                code: 'custom',
                message: 'El precio de recojo o traslado de reingreso debe ser diferente de 0',
                path: ['precioRecojoReingreso'],
            });
        }
    }
});

export type CrearReservaInput = z.input<typeof crearReservaSchema>;


