import { z } from 'zod';
import {
    SUNAT_DOC_BOLETA,
    SUNAT_DOC_FACTURA,
    type SunatTipoDocAfectado,
} from './nota-credito-schema';

export { SUNAT_DOC_BOLETA, SUNAT_DOC_FACTURA, type SunatTipoDocAfectado };

// Catálogo 10 SUNAT: Tipos de Nota de Débito Electrónica
export const MOTIVOS_NOTA_DEBITO = ['01', '02', '03', '10', '11'] as const;

export type CodMotivoNotaDebito = (typeof MOTIVOS_NOTA_DEBITO)[number];

export const notaDebitoItemSchema = z.object({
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

export const crearNotaDebitoSchema = z
    .object({
        comprobanteAfectadoId: z
            .number({ message: 'Selecciona una boleta o factura afectada' })
            .int('Identificador de comprobante inválido')
            .positive('Selecciona una boleta o factura afectada'),
        tipDocAfectado: z.enum([SUNAT_DOC_FACTURA, SUNAT_DOC_BOLETA], {
            message: 'Solo se admiten Facturas (01) o Boletas (03)',
        }),
        serie: z
            .string()
            .trim()
            .length(4, 'La serie debe tener exactamente 4 caracteres')
            .regex(
                /^[FBfb][A-Za-z0-9]{3}$/,
                'La serie debe empezar con F (ej. FD01) o B (ej. BD01)'
            ),
        codMotivo: z.enum(MOTIVOS_NOTA_DEBITO, {
            message: 'Selecciona un motivo válido del Catálogo 10 SUNAT',
        }),
        desMotivo: z
            .string()
            .trim()
            .min(3, 'El sustento debe tener al menos 3 caracteres')
            .max(250, 'El sustento no puede superar los 250 caracteres'),
        items: z
            .array(notaDebitoItemSchema)
            .min(1, 'Debes incluir al menos un ítem o cargo en la nota de débito'),
    })
    .superRefine((data, ctx) => {
        const serieUpper = data.serie.trim().toUpperCase();

        if (data.tipDocAfectado === SUNAT_DOC_FACTURA && !serieUpper.startsWith('F')) {
            ctx.addIssue({
                code: 'custom',
                path: ['serie'],
                message: 'Para una Factura, la serie debe empezar con "F" (ej. FD01)',
            });
        }

        if (data.tipDocAfectado === SUNAT_DOC_BOLETA && !serieUpper.startsWith('B')) {
            ctx.addIssue({
                code: 'custom',
                path: ['serie'],
                message: 'Para una Boleta, la serie debe empezar con "B" (ej. BD01)',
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
                message: 'El importe total de la nota de débito debe ser mayor a 0',
            });
        }
    });

export type CrearNotaDebitoFormValues = z.input<typeof crearNotaDebitoSchema>;
export type CrearNotaDebitoParsedValues = z.output<typeof crearNotaDebitoSchema>;

