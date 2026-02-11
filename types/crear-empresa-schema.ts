import z from "zod";

export const crearEmpresaSchema = z.object({
    nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
    ruc: z.string().min(11, 'El RUC debe tener al menos 11 caracteres'),
    razonSocial: z.string().min(3, 'La razon social debe tener al menos 3 caracteres'),
    direccion: z.string().min(3, 'La direccion debe tener al menos 3 caracteres'),
    telefono: z.string().min(8, 'El telefono debe tener al menos 8 caracteres'),
})