export interface Venta {
    id: number;
    direccion: string | null;
    createdAt: Date;
    tipoDocumento: string | null;
    createdByUserId: string | null;
    lugarVentaId: string;
    cliente: string | null;
    numeroDocument: string | null;
    tipoDePagoId: string;
    comprobantePagoId: number;
    lugarVenta?: {
        nombre: string;
    } | null;
    user: {
        name: string;
    } | null;
    tipoDePago: {
        nombre: string;
        id: string;
    };
    comprobantePago: {
        monto: number;
        numero?: string;
        tipoComprobantePago: {
            nombre: string;
            serie: string;
        };
    };
    productoVenta: {
        precio: number;
        cantidad: number;
        producto?: {
            nombre: string;
        } | null;
    }[];
    adicional?: {
        precio: number;
        cantidad: number;
        producto?: {
            nombre: string;
        } | null;
    }[];
}
