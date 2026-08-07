export interface Huesped {
    id: number;
    email: string | null;
    direccion: string;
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
    genero: "M" | "F" | null;
    edad: number | null;
    tipoDocumento?: {
        nombre: string;
        id: string;
    };
}