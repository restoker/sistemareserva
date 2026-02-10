import z from "zod";

const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
// NOTA:para el error del body size debes de configurara el next.config.js con el siguiente codigo
// next.config.js
// module.exports = {
//     serverActions: {
//         bodySizeLimit: '2mb' // Set desired value here
//     }
// }
export const crearProductoSchema = z.object({
    id: z.string().optional(),
    lugarVentaId: z.string(),
    nombre: z.string().trim().min(3, 'El nombre debe ser más descriptivo').max(200, 'El nombre debe tener menos de 200 caracteres'),
    precioVenta: z.number().min(0, 'El precio de venta debe ser mayor a 0'),
    precioTurista: z.number().min(0, 'El precio turista debe ser mayor a 0'),
    precioPersonal: z.number().min(0, 'El precio personal debe ser mayor a 0'),
    precioCompra: z.number().min(0, 'El precio de compra debe ser mayor a 0'),
    stock: z.int().min(0, 'El stock debe ser mayor a 0'),
    activo: z.boolean().default(true),
    proveedorId: z.string(),
    categoriaId: z.string(),
    imagen: z.custom<FileList>().optional()
        .refine((fileList) => {
            if (!fileList) {
                return true;
            }
            // Validate each file in the FileList
            for (let i = 0; i < fileList.length; i++) {
                const file = fileList[i];
                if (file.size > MAX_FILE_SIZE) {
                    return false; // File too large
                }
                if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
                    return false; // Invalid file type
                }
            }
            return true;
        }, 'La imagen debe ser un archivo .jpg, .png, .webp y no debe superar el tamaño de 1MB.'),
});