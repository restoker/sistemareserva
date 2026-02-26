export interface ClienteReservante {
    id: string;
    email: string | null;
    direccion: string | null;
    telefono: string;
    tipoHuesped: "natural" | "empresa" | null;
    numeroDocumento: string;
    nombreCompleto: string;
    agenciaViaje: string | null;
    habitualidad: number | null;
    observation: string | null;
    tipoDocumentoId: string;
}