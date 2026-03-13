export interface Egresos {
    id: string;
    motivo: string;
    tipoDocumento: string | null;
    serie: string | null;
    numero: string | null;
    fecha: Date | null;
    descripcion: string;
    cajaId: string;
    monto: number;
    estado: 'activo' | 'anulado' | null;
    createdAt: Date | null;
    createdByUserId: string | null;
}