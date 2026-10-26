import z from "zod";

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

export const crearLugarSchema = z.object({
    id: z.string().optional(),
    nombre: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
    activo: z.boolean().optional(),
    imagen: z.custom<FileList | File[] | File>().optional()
        .refine((fileInput) => {
            if (!fileInput) return true;

            // Si es FileList o array de Files
            if (typeof fileInput === 'object' && 'length' in fileInput) {
                const list = fileInput as unknown as FileList;
                if (list.length === 0) return true;
                for (let i = 0; i < list.length; i++) {
                    const file = list[i];
                    if (file && file.size > MAX_FILE_SIZE) {
                        return false;
                    }
                    if (file && !ACCEPTED_IMAGE_TYPES.includes(file.type)) {
                        return false;
                    }
                }
                return true;
            }

            // Si es un objeto File individual
            if (typeof fileInput === 'object' && 'size' in fileInput && 'type' in fileInput) {
                const file = fileInput as unknown as File;
                if (file.size > MAX_FILE_SIZE) return false;
                if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return false;
                return true;
            }

            return true;
        }, 'La imagen debe ser un archivo .jpg, .png o .webp y no debe superar los 2MB.'),
});