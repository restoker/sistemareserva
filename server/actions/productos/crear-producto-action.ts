'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { lugarVenta, producto } from "@/server/schema";
import { crearProductoSchema } from "@/types/crear-producto-schema";
import { actionClient } from "@/types/safe-action";
import { v2 as cloudinary } from 'cloudinary';
import { extractPublicId } from 'cloudinary-build-url';
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
cloudinary.config(process.env.CLOUDINARY_URL ?? '');

export const crearProductoAction = actionClient
    .inputSchema(crearProductoSchema)
    .action(async ({ parsedInput: { id, activo, categoriaId, lugarVentaId, nombre, precioCompra, precioVenta, stock, proveedorId, imagen, precioPersonal, precioTurista } }) => {
        // console.log({ imagen });
        // return { ok: true, msg: 'Producto creado correctamente' };
        // return { ok: true, msg: 'Todo bien' };
        try {
            const session = await auth();
            const userId = session?.user.id;
            if (!userId) return { ok: false, msg: 'No tiene permisos para realizar esta operación' };
            if (id) {
                const productoExiste = await db.query.producto.findFirst({
                    where: (producto, { eq }) => eq(producto.id, id),
                });
                if (!productoExiste) return { ok: false, msg: 'El producto no existe' };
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
                const nameSanitizer = nombre.toLowerCase();

                let urlImage;
                if (imagen && imagen.length > 0) {
                    if (productoExiste.imagen) {
                        const publicIdImage = extractPublicId(productoExiste.imagen);
                        await cloudinary.uploader.destroy(publicIdImage);
                    }
                    urlImage = await uploadImage(imagen[0]);
                    if (!urlImage) return { ok: false, msg: 'Error al actualizar la imagen' };
                }

                await db.update(producto).set({
                    ...(nombre && { nombre: nameSanitizer }),
                    ...(urlImage && { imagen: urlImage }),
                    ...(lugarVentaId && { lugarVentaId: lugarVentaId }),
                    ...(categoriaId && { categoriaId: categoriaId }),
                    ...(proveedorId && { proveedorId: proveedorId }),
                    ...(stock && { stock: stock }),
                    ...(activo && { activo: activo }),
                    ...(precioCompra && { precioCompra: precioCompra }),
                    ...(precioVenta && { precioVenta: precioVenta }),
                    ...(precioPersonal && { precioPersonal: precioPersonal }),
                    ...(precioTurista && { precioTurista: precioTurista }),
                    modifiedByUserId: userId,
                }).where(eq(producto.id, id));
                revalidatePath('/dashboard/market/products');
                return { ok: true, msg: 'Producto actualizado correctamente' };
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

            const nameSanitizer = nombre.toLowerCase();
            if (imagen) {
                const urlImage = await uploadImage(imagen[0]);
                if (!urlImage) return { ok: false, msg: 'Error al subir la imagen' };
                const newProduct = await db.insert(producto).values({
                    nombre: nameSanitizer,
                    imagen: urlImage,
                    precioCompra: precioCompra,
                    precioVenta: precioVenta,
                    stock: stock,
                    categoriaId,
                    proveedorId,
                    lugarVentaId,
                    createdByUserId: userId,
                    precioPersonal,
                    precioTurista,
                });
            } else {
                const newProduct = await db.insert(producto).values({
                    imagen: '',
                    nombre: nameSanitizer,
                    precioCompra: precioCompra,
                    precioVenta: precioVenta,
                    precioPersonal,
                    precioTurista,
                    stock: stock,
                    categoriaId,
                    proveedorId,
                    lugarVentaId,
                    createdByUserId: userId,
                });
            }
            revalidatePath('/dashboard/market/products');
            return { ok: true, msg: 'Producto creado correctamente' };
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
        // console.log(e);
        return null;
    }
}