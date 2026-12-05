import { z } from 'zod';

// Catálogo 20 SUNAT: Motivos de traslado
export const MOTIVOS_TRASLADO_GUIA = [
    '01', // Venta
    '02', // Compra
    '04', // Traslado entre establecimientos de la misma empresa
    '08', // Importación
    '09', // Exportación
    '13', // Otros
    '14', // Venta sujeta a confirmación del comprador
    '18', // Traslado emisor itinerante CP
    '19', // Traslado a zona primaria
] as const;

export type CodMotivoTrasladoGuia = (typeof MOTIVOS_TRASLADO_GUIA)[number];

export const MODALIDAD_PUBLICO = '01' as const;
export const MODALIDAD_PRIVADO = '02' as const;
export type ModalidadTrasladoGuia = typeof MODALIDAD_PUBLICO | typeof MODALIDAD_PRIVADO;

export const UNIDADES_PESO_GUIA = ['KGM', 'TNE'] as const;
export type UnidadPesoGuia = (typeof UNIDADES_PESO_GUIA)[number];

export const TIPOS_DOC_IDENTIDAD_SUNAT = ['6', '1', '4', '7', '0'] as const;
export type TipoDocIdentidadSunat = (typeof TIPOS_DOC_IDENTIDAD_SUNAT)[number];

export const INDICADOR_VEHICULO_M1L = 'SUNAT_Envio_IndicadorTrasladoVehiculoM1L';

export const guiaRemisionItemSchema = z.object({
    codigo: z
        .string()
        .trim()
        .min(1, 'Ingresa un código')
        .max(30, 'Máximo 30 caracteres'),
    descripcion: z
        .string()
        .trim()
        .min(3, 'La descripción debe tener al menos 3 caracteres')
        .max(250, 'Máximo 250 caracteres'),
    unidad: z
        .string()
        .trim()
        .min(2, 'Selecciona una unidad')
        .max(3, 'Máximo 3 caracteres'),
    cantidad: z
        .number({ message: 'Ingresa una cantidad válida' })
        .positive('La cantidad debe ser mayor a 0'),
});

export const crearGuiaRemisionSchema = z
    .object({
        serie: z
            .string()
            .trim()
            .length(4, 'La serie debe tener exactamente 4 caracteres')
            .regex(
                /^[Tt][A-Za-z0-9]{3}$/,
                'La serie de guía debe empezar con "T" (ej. TG01 o T001)'
            ),
        comprobantePagoId: z.number().int().positive().nullable().optional(),
        observacion: z.string().trim().max(250, 'Máximo 250 caracteres').optional(),

        destinatarioTipoDoc: z.enum(TIPOS_DOC_IDENTIDAD_SUNAT, {
            message: 'Selecciona un tipo de documento válido',
        }),
        destinatarioNumDoc: z
            .string()
            .trim()
            .min(1, 'El número de documento es obligatorio')
            .max(15, 'Máximo 15 caracteres'),
        destinatarioNombre: z
            .string()
            .trim()
            .min(2, 'La razón social o nombre debe tener al menos 2 caracteres')
            .max(100, 'Máximo 100 caracteres'),

        codTraslado: z.enum(MOTIVOS_TRASLADO_GUIA, {
            message: 'Selecciona un motivo de traslado del Catálogo 20',
        }),
        desTraslado: z.string().trim().max(100, 'Máximo 100 caracteres').optional(),
        modTraslado: z.enum([MODALIDAD_PUBLICO, MODALIDAD_PRIVADO], {
            message: 'Selecciona una modalidad de traslado',
        }),
        vehiculoM1L: z.boolean(),
        fecTraslado: z
            .string()
            .trim()
            .regex(/^\d{4}-\d{2}-\d{2}$/, 'Selecciona una fecha válida (AAAA-MM-DD)'),
        pesoTotal: z
            .number({ message: 'Ingresa un peso válido' })
            .positive('El peso total debe ser mayor a 0'),
        undPesoTotal: z.enum(UNIDADES_PESO_GUIA, {
            message: 'Selecciona KGM o TNE',
        }),
        numBultos: z.number().int('Debe ser un entero').positive('Debe ser mayor a 0').nullable().optional(),

        partidaUbigueo: z
            .string()
            .trim()
            .regex(/^\d{6}$/, 'El ubigeo debe tener 6 dígitos'),
        partidaDireccion: z
            .string()
            .trim()
            .min(3, 'La dirección de partida debe tener al menos 3 caracteres')
            .max(250, 'Máximo 250 caracteres'),

        llegadaUbigueo: z
            .string()
            .trim()
            .regex(/^\d{6}$/, 'El ubigeo debe tener 6 dígitos'),
        llegadaDireccion: z
            .string()
            .trim()
            .min(3, 'La dirección de llegada debe tener al menos 3 caracteres')
            .max(250, 'Máximo 250 caracteres'),

        // Transporte público (01)
        transportistaNumDoc: z.string().trim().max(15).optional(),
        transportistaRznSocial: z.string().trim().max(100).optional(),
        transportistaNroMtc: z.string().trim().max(20).optional(),

        // Transporte privado (02)
        vehiculoPlaca: z.string().trim().max(10).optional(),
        vehiculoNroCirculacion: z.string().trim().max(20).optional(),
        conductorTipoDoc: z.enum(['1', '4', '7']).optional(),
        conductorNroDoc: z.string().trim().max(15).optional(),
        conductorNombres: z.string().trim().max(100).optional(),
        conductorApellidos: z.string().trim().max(100).optional(),
        conductorLicencia: z.string().trim().max(20).optional(),

        items: z
            .array(guiaRemisionItemSchema)
            .min(1, 'Debes agregar al menos un bien o ítem a trasladar'),
    })
    .superRefine((data, ctx) => {
        if (data.destinatarioTipoDoc === '6' && !/^\d{11}$/.test(data.destinatarioNumDoc)) {
            ctx.addIssue({
                code: 'custom',
                path: ['destinatarioNumDoc'],
                message: 'El RUC debe tener exactamente 11 dígitos numéricos',
            });
        }

        if (data.destinatarioTipoDoc === '1' && !/^\d{8}$/.test(data.destinatarioNumDoc)) {
            ctx.addIssue({
                code: 'custom',
                path: ['destinatarioNumDoc'],
                message: 'El DNI debe tener exactamente 8 dígitos numéricos',
            });
        }

        if (data.codTraslado === '13' && !(data.desTraslado ?? '').trim()) {
            ctx.addIssue({
                code: 'custom',
                path: ['desTraslado'],
                message: 'Especifica la descripción del motivo cuando seleccionas "Otros"',
            });
        }

        if (data.vehiculoM1L) {
            return;
        }

        if (data.modTraslado === MODALIDAD_PUBLICO) {
            const rucTrans = (data.transportistaNumDoc ?? '').trim();
            const rznTrans = (data.transportistaRznSocial ?? '').trim();

            if (!/^\d{11}$/.test(rucTrans)) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['transportistaNumDoc'],
                    message: 'Ingresa un RUC válido de 11 dígitos para el transportista',
                });
            }
            if (rznTrans.length < 2) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['transportistaRznSocial'],
                    message: 'Ingresa la razón social del transportista',
                });
            }
        }

        if (data.modTraslado === MODALIDAD_PRIVADO) {
            const placa = (data.vehiculoPlaca ?? '').trim();
            const nroDoc = (data.conductorNroDoc ?? '').trim();
            const nombres = (data.conductorNombres ?? '').trim();
            const apellidos = (data.conductorApellidos ?? '').trim();
            const licencia = (data.conductorLicencia ?? '').trim();

            if (placa.length < 5) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['vehiculoPlaca'],
                    message: 'Ingresa la placa del vehículo principal (ej. ABC123)',
                });
            }
            if (nroDoc.length < 5) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['conductorNroDoc'],
                    message: 'Ingresa el número de documento del conductor',
                });
            }
            if (nombres.length < 2) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['conductorNombres'],
                    message: 'Ingresa los nombres del conductor',
                });
            }
            if (apellidos.length < 2) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['conductorApellidos'],
                    message: 'Ingresa los apellidos del conductor',
                });
            }
            if (licencia.length < 5) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['conductorLicencia'],
                    message: 'Ingresa el número de licencia de conducir',
                });
            }
        }
    });

export type CrearGuiaRemisionFormValues = z.input<typeof crearGuiaRemisionSchema>;
export type CrearGuiaRemisionParsedValues = z.output<typeof crearGuiaRemisionSchema>;

