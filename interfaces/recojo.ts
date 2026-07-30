export interface Recojo {
    id: string;
    hora: Date;
    precio: number;
    isPaid: boolean | null;
    esSoloTraslado: boolean | null;
    observacion: string;
    createdAt: Date | null;
    isActive: boolean | null;
    roomId: string;
    tipoPagoRecojoId: string | null;
    reservaId: string | null;
    traslado: boolean | null;
    estanciaId: string | null;
    comprobantePagoId: number | null;
    cajaId: string | null;
    tipoPagoRecojo: {
        id: string;
        nombre: string;
    } | null;
}