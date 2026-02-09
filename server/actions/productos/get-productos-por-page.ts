'use server';

import { Producto } from "@/interfaces";
import db from "@/server";
import { producto } from "@/server/schema";
import { count, eq } from "drizzle-orm";

export const getProductosPorPage = async (page: number, pageSize: number, placeId: string): Promise<Producto[]> => {
    try {
        const offsetValue = (page - 1) * pageSize;

        // Query the database with orderBy, limit, and offset
        const productos = await db.query.producto.findMany({
            where: (producto, { eq }) => eq(producto.lugarVentaId, placeId),
            orderBy: (producto, { asc }) => asc(producto.id),
            limit: pageSize,
            offset: offsetValue,
        });
        return productos;
    } catch (e) {
        console.error(e);
        return [];
    }
}

export const totalProducts = async (placeId: string) => {
    try {
        const total = await db.select({
            count: count(),
        }).from(producto).where(eq(producto.lugarVentaId, placeId));
        return total[0]?.count || 0;
    } catch (e) {
        return 0;
    }
}