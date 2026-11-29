import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import ResumentChart from "./_ui/ResumentChart";

export const dynamic = 'force-dynamic';

export interface SerializedProductItem {
    id: string;
    nombre: string;
    precioVenta: number;
    precioCompra: number;
    stock: number;
    activo: boolean | null;
    imagen: string | null;
    categoriaId: string;
    categoriaNombre: string;
    lugarVentaId: string;
    lugarVentaNombre: string;
}

export interface SerializedSaleItem {
    id: string | number;
    productoId: string;
    productoNombre: string;
    categoriaNombre: string;
    cantidad: number;
    precioUnitario: number;
    total: number;
    fecha: string;
    tipo: "venta" | "adicional";
}

export interface SerializedCategory {
    id: string;
    nombre: string;
}

export default async function ReportePage() {
    // 1. Obtener todos los productos con categoría y lugar de venta
    const rawProductos = await db.query.producto.findMany({
        with: {
            categoria: {
                columns: {
                    id: true,
                    nombre: true,
                },
            },
            lugarVenta: {
                columns: {
                    id: true,
                    nombre: true,
                },
            },
        },
        orderBy: (p, { asc }) => [asc(p.nombre)],
    });

    const productos: SerializedProductItem[] = rawProductos.map((p) => ({
        id: p.id,
        nombre: p.nombre,
        precioVenta: p.precioVenta,
        precioCompra: p.precioCompra,
        stock: p.stock,
        activo: p.activo,
        imagen: p.imagen,
        categoriaId: p.categoriaId,
        categoriaNombre: p.categoria?.nombre || "Sin categoría",
        lugarVentaId: p.lugarVentaId,
        lugarVentaNombre: p.lugarVenta?.nombre || "Market",
    }));

    // 2. Obtener todas las categorías
    const rawCategorias = await db.query.categoriaProducto.findMany({
        where: (cat, { eq }) => eq(cat.activo, true),
        orderBy: (c, { asc }) => [asc(c.nombre)],
    });

    const categorias: SerializedCategory[] = rawCategorias.map((c) => ({
        id: c.id,
        nombre: c.nombre,
    }));

    // 3. Obtener ventas detalladas desde productoVenta
    const rawProductoVentas = await db.query.productoVenta.findMany({
        with: {
            producto: {
                with: {
                    categoria: true,
                },
            },
            venta: {
                columns: {
                    id: true,
                    createdAt: true,
                },
            },
        },
    });

    // 4. Obtener consumos adicionales en habitaciones
    const rawAdicionales = await db.query.adicional.findMany({
        with: {
            producto: {
                with: {
                    categoria: true,
                },
            },
        },
    });

    // Mapear ventas a una estructura uniforme y serializable
    const ventasItems: SerializedSaleItem[] = [];

    for (const pv of rawProductoVentas) {
        const fecha = pv.createdAt
            ? new Date(pv.createdAt).toISOString()
            : pv.venta?.createdAt
            ? new Date(pv.venta.createdAt).toISOString()
            : new Date().toISOString();

        ventasItems.push({
            id: `pv-${pv.id}`,
            productoId: pv.productoId,
            productoNombre: pv.producto?.nombre || "Producto",
            categoriaNombre: pv.producto?.categoria?.nombre || "General",
            cantidad: pv.cantidad || 0,
            precioUnitario: pv.precio || 0,
            total: (pv.cantidad || 0) * (pv.precio || 0),
            fecha,
            tipo: "venta",
        });
    }

    for (const ad of rawAdicionales) {
        const fecha = ad.createdAt ? new Date(ad.createdAt).toISOString() : new Date().toISOString();
        ventasItems.push({
            id: `ad-${ad.id}`,
            productoId: ad.productoId,
            productoNombre: ad.producto?.nombre || "Producto",
            categoriaNombre: ad.producto?.categoria?.nombre || "General",
            cantidad: ad.cantidad || 0,
            precioUnitario: ad.precio || 0,
            total: ad.total || (ad.cantidad || 0) * (ad.precio || 0),
            fecha,
            tipo: "adicional",
        });
    }

    return (
        <Dashboard theme="light">
            <div className="light-form w-full min-w-0 max-w-7xl mx-auto space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden font-sans">
                <ResumentChart
                    productos={productos}
                    ventasItems={ventasItems}
                    categorias={categorias}
                />
            </div>
        </Dashboard>
    );
}
