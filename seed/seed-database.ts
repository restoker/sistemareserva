import bcrypt from "bcryptjs";
// import { initialUserData } from "./seed.ts";
// import db from '../server/index.ts';
// import { users } from '../server/schema.ts';
import { initialUserData, amenitiesData, countries, seedTipoPago, seedTipoDocumento } from "./seed.ts";
import db from '../server/index.ts';
import { amenities, users, pais, tipoPago, tipoDocumento } from '../server/schema.ts';

async function main() {
    try {
        // console.log(initialUserData);
        // add user
        const promise1 = await db.delete(users);
        // await db.delete(tipoHabitacion);
        // await db.delete(nivelHotel);
        const promise2 = await db.delete(amenities);
        const promise3 = await db.delete(pais);
        const promise4 = await db.delete(tipoPago);
        const promise5 = await db.delete(tipoDocumento);
        // await db.delete(habitacion);
        // await db.delete(agenciasViajes);
        // await db.delete(tipoDocumento);
        // await db.delete(clienteReservante);
        // await db.delete(huesped);
        // await db.delete(tipoPago);
        // await db.delete(reserva);
        // await db.delete(estadia);
        await Promise.all([promise1, promise2, promise3, promise4, promise5]);

        initialUserData.forEach(async (user) => {
            const encrypPassword = await bcrypt.hash(user.password, 10);
            await db.insert(users).values({
                email: user.email,
                name: user.name,
                lastname: user.lastname,
                username: user.username,
                password: encrypPassword,
                role: user.role,
            });
        });

        await db.insert(amenities).values([...amenitiesData]);
        await db.insert(pais).values([...countries]);
        await db.insert(tipoPago).values([...seedTipoPago]);
        await db.insert(tipoDocumento).values([...seedTipoDocumento]);
        console.log('Datos insertados correctamente');
    } catch (e) {
        console.log(e);
        console.log('No se pudo agregar datos a la base de datos');
        return;
    }
}

(() => {
    main();
})();