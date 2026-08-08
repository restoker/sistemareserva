'use server';

import { crearHabitacionSchema } from "@/types/crear-habitacion-schema";
import { actionClient } from "@/types/safe-action";
import db from "..";
import { amenitiesHabitacion, habitacion } from "../schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export const createHabitacionAction = actionClient
    .inputSchema(crearHabitacionSchema)
    .action(async ({ parsedInput: { numero, nivel, categoria, precio, amenities, id, descripcion, disponible, capacidad } }) => {
        try {
            if (!id) {
                const habitacionExiste = await db.query.habitacion.findFirst({
                    where: (habitacion, { eq }) => eq(habitacion.numero, numero),
                })
                if (habitacionExiste) return { ok: false, msg: 'El número de la habitación ya existe' };
                // verificar si el número de la habitación ya existe

                const newRoom = await db.insert(habitacion).values({
                    ...(numero && { nombre: `habitacion ${numero}` }),
                    numero: Number(numero),
                    nivel: Number(nivel),
                    precio,
                    idTipo: categoria,
                    ...(capacidad && { capacidad: Number(capacidad) }),
                    ...(descripcion && { descripcion }),
                    ...(disponible && { is_active: disponible }),
                }).returning();
                const idRoom = newRoom[0].id;

                const amenitiesRoom = await db.insert(amenitiesHabitacion).values(
                    amenities.map((amenity) => ({
                        habitacionId: idRoom,
                        amenitiesId: amenity,
                    }))
                );

                revalidatePath('/dashboard/habitacion');
                return { ok: true, msg: 'Habitación creada correctamente' };
            }

            const habitacionExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, id),
            })
            if (!habitacionExiste) return { ok: false, msg: 'Habitación no encontrada' };

            // const roomUpdate = await db.insert(habitacion).values({
            //     id,
            //     ...(numero && { nombre: `habitacion ${numero}` }),
            //     ...(numero && { numero: Number(numero) }),
            //     ...(nivel && { nivel: Number(nivel) }),
            //     ...(precio && { precio }),
            //     ...(categoria && { idTipo: categoria }),
            //     ...(descripcion && { descripcion }),
            //     ...(disponible && { is_active: disponible }),
            // }).onConflictDoUpdate({
            //     target: habitacion.id,
            //     set: {
            //         ...(numero && { nombre: `habitacion ${numero}` }),
            //         ...(numero && { numero: Number(numero) }),
            //         ...(nivel && { nivel: Number(nivel) }),
            //         ...(precio && { precio }),
            //         ...(categoria && { idTipo: categoria }),
            //         ...(descripcion && { descripcion }),
            //         ...(disponible && { is_active: disponible }),
            //     },
            //     setWhere: (habitacion, { eq }) => eq(habitacion.id, id),
            // });

            const roomUpdated = await db.update(habitacion).set({
                ...(numero && { nombre: `habitacion ${numero}` }),
                ...(numero && { numero: Number(numero) }),
                ...(nivel && { nivel: Number(nivel) }),
                ...(precio && { precio }),
                ...(categoria && { idTipo: categoria }),
                ...(descripcion && { descripcion }),
                ...(disponible && { is_active: disponible }),
                ...(capacidad && { capacidad: Number(capacidad) }),
            }).where(eq(habitacion.id, id));

            await db.delete(amenitiesHabitacion).where(eq(amenitiesHabitacion.habitacionId, id));
            await db.insert(amenitiesHabitacion).values(
                amenities.map((amenity) => ({
                    habitacionId: id,
                    amenitiesId: amenity,
                }))
            );
            // const amenitiesRoom = await db.insert(amenitiesHabitacion).values(
            //     amenities.map((amenity) => ({
            //         habitacionId: id,
            //         amenitiesId: amenity,
            //     }))
            // ).onConflictDoUpdate({
            //     target: amenitiesHabitacion.amenitiesId,
            //     set: {
            //         amenitiesId: amenitiesHabitacion.amenitiesId,
            //     },
            // });

            revalidatePath('/dashboard/habitacion');
            return { ok: true, msg: 'Habitación actualizada correctamente' };

        } catch (e) {
            return { ok: false, msg: 'Error al crear la habitación' };
        }
    });