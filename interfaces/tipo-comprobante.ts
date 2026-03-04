export interface TipoComprobante {
    id: number;
    nombre: string;
    numero: string;
    serie: string;
    correlative: number;
    estado: boolean | null;
    nombreSunat: string | null;
}