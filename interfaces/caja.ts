export interface Caja {
    id: string;
    estado: "abierto" | "cerrado" | null;
    userId: string;
    fechaApertura: Date | null;
    fechaCierre: Date | null;
    montoApertura: number;
    montoCierre: number | null;
    fechaCreada: Date | null;
    usuario: {
        name: string;
        lastname: string;
    }
}