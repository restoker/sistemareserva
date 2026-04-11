export interface Recivo {
    id: number;
    createdAt: Date;
    createdByUserId: string | null;
    lugarVentaId: string;
    comprobantePagoId: number;
    cliente: string | null;
    numeroDocument: string | null;
    direccion: string | null;
    tipoDocumento: string | null;
    adicional: {
        precio: number;
        cantidad: number;
        productoId: string;
        producto: {
            nombre: string;
        };
    }[];
    lugarVenta: {
        nombre: string;
    };
    comprobantePago: {
        numero: string;
        monto: number;
        tipoComprobantePagoId: number;
        tipoComprobantePago: {
            serie: string;
            nombre: string;
        };
    };
    productoVenta: {
        precio: number;
        cantidad: number;
        productoId: string;
        producto: {
            nombre: string;
        };
    }[];
    tipoDePago: {
        nombre: string;
    },
    user: {
        username: string;
    } | null,
}
