import z from "zod";

const MAX_FILE_SIZE = 4 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const crearProductoSchema = z.object({
    id: z.string().optional(),
    lugarVenta: z.enum(['botica', 'restaurante', 'bar', 'lavanderia', 'market']),
    nombre: z.string(),
    precioVenta: z.number(),
    precioCompra: z.number(),
    stock: z.int(),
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
        }, 'La imagen debe ser un archivo .jpg, .png, .webp y no debe superar los 4MB.'),
})