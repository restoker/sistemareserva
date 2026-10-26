'use server';

import { Producto } from "@/interfaces";
import db from "@/server";
import { producto } from "@/server/schema";
import { count, eq } from "drizzle-orm";

export const getProductosPorPage = async (page: number = 1, pageSize: number, placeId: string): Promise<{ productos: Producto[], totalProductos: number, currentPage: number, pagination: number }> => {
    try {
        if (isNaN(Number(page))) page = 1;
        if (Number(page) < 1) page = 1;
        const offsetValue = (Number(page) - 1) * pageSize;
        // Query the database with orderBy, limit, and offset
        const productos = await db.query.producto.findMany({
            where: (producto, { eq }) => eq(producto.lugarVentaId, placeId),
            orderBy: (producto, { asc }) => asc(producto.id),
            limit: pageSize,
            offset: offsetValue,
            with: {
                productoVenta: true,
                kardex: true,
            },
        });
        const totalProducts = await db.select({
            count: count(),
        }).from(producto).where(eq(producto.lugarVentaId, placeId));

        return {
            productos,
            totalProductos: totalProducts[0].count,
            currentPage: page,
            pagination: Math.ceil(totalProducts[0].count / pageSize),
        };
    } catch (e) {
        // console.error(e);
        return {
            productos: [],
            totalProductos: 0,
            currentPage: 1,
            pagination: 0
        };
    }
}

// export const totalProducts = async (placeId: string) => {
//     try {

//         return total[0]?.count || 0;
//     } catch (e) {
//         return 0;
//     }
// }