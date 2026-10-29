export interface Producto {
    activo: boolean | null;
    categoriaId: string;
    createdByUserId: string | null;
    id: string;
    imagen: string | null;
    // cantidad: number | null;
    lugarVentaId: string;
    modifiedByUserId: string | null;
    nombre: string;
    precioCompra: number;
    precioVenta: number;
    precioPersonal: number;
    precioTurista: number;
    proveedorId: string;
    stock: number;
    createdAt: Date | null;
    lugarVenta?: {
        id?: string;
        nombre: string;
    } | null;
    categoria?: {
        id?: string;
        nombre: string;
    } | null;
    productoVenta: {
        id: number;
        precio: number;
        createdAt: Date;
        createdByUserId: string | null;
        cantidad: number;
        productoId: string;
        ventaId: number;
    }[] | null;
    kardex: {
        id: string;
        type: "IN" | "OUT";
        precio: number;
        createdAt: Date;
        quantity: number;
        valance: number;
        reference: string | null;
        productId: string | null;
    }[] | null;
}
