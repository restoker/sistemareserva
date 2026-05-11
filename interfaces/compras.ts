export interface Compras {
    estado: "pagado" | "pendiente" | null;
    id: string;
    createdAt: Date | null;
    userId: string;
    monto: number;
    cajaId: string;
    numeroComprobante: string;
    isACredito: boolean | null;
    numeroDiasCredito: number | null;
    fechaComprobante: Date | null;
    tipoComprobantePagoId: number;
    proveedor: string & {
        nombre: string;
    };
    caja: {
        userId: string;
    };
    usuario: {
        name: string;
        lastname: string;
        username: string;
    };
}