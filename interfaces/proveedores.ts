export interface Proveedores {
    id: string,
    numeroDocumento: string | null,
    nombre: string,
    direccion: string | null,
    razonSocial: string | null,
    telefono: string | null,
    email: string | null,
    activo: boolean | null,
    tipoDocumentoId: string | null,
}