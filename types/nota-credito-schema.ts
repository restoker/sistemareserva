import { z } from 'zod';

export const SUNAT_DOC_FACTURA = '01' as const;
export const SUNAT_DOC_BOLETA = '03' as const;
export type SunatTipoDocAfectado = typeof SUNAT_DOC_FACTURA | typeof SUNAT_DOC_BOLETA;

export const MOTIVOS_NOTA_CREDITO = [
    '01',
    '02',
    '03',
    '04',
    '05',
    '06',
    '07',
    '08',
    '09',
    '10',
    '11',
    '12',
    '13',
] as const;

export type CodMotivoNotaCredito = (typeof MOTIVOS_NOTA_CREDITO)[number];

export const notaCreditoItemSchema = z.object({
    descripcion: z
        .string()
        .trim()
        .min(3, 'La descripción debe tener al menos 3 caracteres')
        .max(250, 'La descripción no puede superar los 250 caracteres'),
    unidad: z.enum(['ZZ', 'NIU'], {
        message: 'Selecciona una unidad válida',
    }),
    cantidad: z
        .number({ message: 'Ingresa una cantidad válida' })
        .positive('La cantidad debe ser mayor a 0'),
    precioUnitario: z
        .number({ message: 'Ingresa un precio unitario válido' })
        .positive('El precio unitario debe ser mayor a 0'),
});

export const crearNotaCreditoSchema = z
    .object({
        comprobanteAfectadoId: z
            .number({ message: 'Selecciona una boleta o factura afectada' })
            .int('Identificador de comprobante inválido')
            .positive('Selecciona una boleta o factura afectada'),
        tipDocAfectado: z.enum(['01', '03'], {
            message: 'Solo se admiten Facturas (01) o Boletas (03)',
        }),
        montoMaximoComprobante: z.number().positive(),
        serie: z
            .string()
            .trim()
            .length(4, 'La serie debe tener exactamente 4 caracteres')
            .regex(
                /^[FBfb][A-Za-z0-9]{3}$/,
                'La serie debe empezar con F (ej. FC01) o B (ej. BC01)'
            ),
        codMotivo: z.enum(MOTIVOS_NOTA_CREDITO, {
            message: 'Selecciona un motivo válido del Catálogo 09 SUNAT',
        }),
        desMotivo: z
            .string()
            .trim()
            .min(3, 'El sustento debe tener al menos 3 caracteres')
            .max(250, 'El sustento no puede superar los 250 caracteres'),
        items: z
            .array(notaCreditoItemSchema)
            .min(1, 'Debes incluir al menos un ítem en la nota de crédito'),
    })
    .superRefine((data, ctx) => {
        const serieUpper = data.serie.trim().toUpperCase();

        if (data.tipDocAfectado === '01' && !serieUpper.startsWith('F')) {
            ctx.addIssue({
                code: 'custom',
                path: ['serie'],
                message: 'Para una Factura, la serie debe empezar con "F" (ej. FC01)',
            });
        }

        if (data.tipDocAfectado === '03' && !serieUpper.startsWith('B')) {
            ctx.addIssue({
                code: 'custom',
                path: ['serie'],
                message: 'Para una Boleta, la serie debe empezar con "B" (ej. BC01)',
            });
        }

        const totalCalculado =
            Math.round(
                data.items.reduce(
                    (acc, item) => acc + item.cantidad * item.precioUnitario,
                    0
                ) * 100
            ) / 100;

        if (totalCalculado <= 0) {
            ctx.addIssue({
                code: 'custom',
                path: ['items'],
                message: 'El importe total de la nota de crédito debe ser mayor a 0',
            });
        } else if (totalCalculado > data.montoMaximoComprobante + 0.01) {
            ctx.addIssue({
                code: 'custom',
                path: ['items'],
                message: `El total (${totalCalculado.toFixed(2)}) no puede superar el importe del comprobante afectado (${data.montoMaximoComprobante.toFixed(2)})`,
            });
        }
    });

export type CrearNotaCreditoFormValues = z.input<typeof crearNotaCreditoSchema>;
export type CrearNotaCreditoParsedValues = z.output<typeof crearNotaCreditoSchema>;
