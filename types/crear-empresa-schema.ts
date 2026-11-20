import z from "zod";

const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'image/svg+xml'];

export const crearEmpresaSchema = z.object({
    id: z.uuid().optional(),
    nombre: z.string().trim().min(3, 'El nombre debe tener al menos 3 caracteres'),
    ruc: z.string().trim().min(11, 'El RUC debe tener al menos 11 caracteres'),
    razonSocial: z.string().trim().min(3, 'La razon social debe tener al menos 3 caracteres'),
    direccion: z.string().trim().min(3, 'La direccion debe tener al menos 3 caracteres'),
    telefono: z.string().trim().min(8, 'El telefono debe tener al menos 8 caracteres'),
    igv: z.number().positive('El IGV debe ser un número positivo'),
    ciudad: z.string().trim().min(1, 'La ciudad debe tener al menos 1 caracter'),
    usuarioSol: z.string().optional(),
    claveSol: z.string().optional(),
    passwordCertificadoDigital: z.string().optional(),
    certificado: z.custom<FileList | File>().optional(),
    haveCert: z.boolean().optional(),
    clienteId: z.string().trim().optional(),
    clienteSecret: z.string().trim().optional(),
    ubigeo: z
        .string()
        .trim()
        .regex(/^\d{6}$/, 'El ubigeo debe tener 6 dígitos numéricos (ej. 220901)')
        .or(z.literal(''))
        .optional(),
    departamento: z.string().trim().max(100, 'El departamento no debe superar los 100 caracteres').optional(),
    provincia: z.string().trim().max(100, 'La provincia no debe superar los 100 caracteres').optional(),
    distrito: z.string().trim().max(100, 'El distrito no debe superar los 100 caracteres').optional(),
    produccion: z.enum(['desarrollo', 'producción']).optional().default('desarrollo').refine((value) => {
        if (!value) return true;
        if (value.trim() === 'desarrollo' || value.trim() === 'producción') {
            return true;
        }
        return false;
    }, 'Seleccione una opción'),
    color: z.string().trim().optional(),
    rubro: z.string().trim().optional(),
    logo: z.custom<FileList>().optional()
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
    email: z.email('El email debe ser válido').or(z.literal('')),
    isActive: z.boolean().default(true),
})
