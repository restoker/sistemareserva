'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { crearProductoSchema } from "@/types/crear-producto-schema";
import { actionClient } from "@/types/safe-action";
import { v2 as cloudinary } from 'cloudinary';
cloudinary.config(process.env.CLOUDINARY_URL ?? '');

export const crearProductoAction = actionClient
    .inputSchema(crearProductoSchema)
    .action(async ({ parsedInput: { id, activo, categoriaId, lugarVenta, nombre, precioCompra, precioVenta, stock, proveedorId, imagen } }) => {

        try {
            const session = await auth();
            const userId = session?.user.id;
            if (!userId) return { ok: false, msg: 'No tiene permisos para realizar esta operación' };
            if (id) {
                const productoExiste = await db.query.producto.findFirst({
                    where: (producto, { eq }) => eq(producto.id, id),
                });
                if (!productoExiste) return { ok: false, msg: 'El producto no existe' };
            }

            const productoExiste = await db.query.producto.findFirst({
                where: (producto, { eq }) => eq(producto.nombre, nombre),
            });
            if (productoExiste) return { ok: false, msg: 'El producto ya existe' };

            // verificar si la categoria existe
            const categoriaExiste = await db.query.categoriaProducto.findFirst({
                where: (categoriaProducto, { eq }) => eq(categoriaProducto.id, categoriaId),
            });
            if (!categoriaExiste) return { ok: false, msg: 'La categoria no existe' };

            // verificar si el proveedor existe
            const proveedorExiste = await db.query.proveedores.findFirst({
                where: (proveedores, { eq }) => eq(proveedores.id, proveedorId),
            });
            if (!proveedorExiste) return { ok: false, msg: 'El proveedor no existe' };

        } catch (e) {
            return { ok: false, msg: 'Error al crear el producto' }
        }
    })



const uploadImage = async (image: File) => {
    try {
        const buffer = await image.arrayBuffer();
        const base64Image = Buffer.from(buffer).toString('base64');
        const result = await cloudinary.uploader.upload(`data:image/png;base64,${base64Image}`);
        return result.secure_url;
    } catch (e) {
        console.log(e);
        return null;
    }
}