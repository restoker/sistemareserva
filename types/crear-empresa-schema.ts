import z from "zod";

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
    produccion: z.boolean().default(false),
    color: z.string().trim().optional(),
    rubro: z.string().trim().optional(),
    logo: z.string().trim().optional(),
    email: z.email('El email debe ser válido').or(z.literal('')),
    isActive: z.boolean().default(true),
})
