export interface Huesped {
    id: number;
    email: string | null;
    direccion?: string | null;
    telefono: string | null;
    habitacionId: string;
    pais: string;
    tipoHuesped: "natural" | "empresa" | null;
    numeroDocumento: string;
    nombreCompleto: string;
    agenciaViaje: string | null;
    observation: string | null;
    tipoDocumentoId: string;
    saldo: number | null;
    adicional: number | null;
    estadiaId: string;
    genero: "M" | "F" | "O" | null;
    edad: number | null;
    ciudad?: string | null; /** nuevos campos ----------*/
    procedencia?: string | null; /** nuevos campos ----------*/
    destino?: string | null; /** nuevos campos ----------*/
    medioTransporte?: string | null; /** nuevos campos ----------*/
    motivoViaje?: "turismo" | "negocios" | "otro" | null; /** nuevos campos ----------*/
    tipoDocumento?: {
        nombre: string;
        id: string;
    };
    habitacion?: {
        id?: string;
        numero?: string | number | null;
        tipoHabitacion?: {
            id?: string;
            nombre?: string | null;
        } | null;
    } | null;
    estadias?: {
        id?: string;
        fechaEntrada?: Date | string | null;
        fechaSalida?: Date | string | null;
        precioAcordado?: number | null;
    } | null;
    facurarNumeroDocumento?: string | null;
    facurarRazonSocial?: string | null;
    facurarDireccion?: string | null;
    facurarEmail?: string | null;
    facurarTelefono?: string | null;
}