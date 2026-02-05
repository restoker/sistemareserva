export interface Producto {
    activo: boolean | null,
    categoriaId: string,
    createdByUserId: string | null,
    id: string,
    imagen: string | null,
    lugarVentaId: string,
    modifiedByUserId: string | null,
    nombre: string,
    precioCompra: number,
    precioVenta: number,
    proveedorId: string,
    stock: number,
    createdAt: Date | null,
    lugarVenta?: {
        nombre: string,
    },
}