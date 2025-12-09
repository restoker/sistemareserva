import bcrypt from "bcryptjs";
// import { initialUserData } from "./seed.ts";
// import db from '../server/index.ts';
// import { users } from '../server/schema.ts';
import { initialUserData } from "./seed.ts";
import db from '../server/index.ts';
import { users } from '../server/schema.ts';

async function main() {
    try {
        // console.log(initialUserData);
        // add user
        initialUserData.forEach(async (user) => {
            const encrypPassword = await bcrypt.hash(user.password, 10);
            await db.insert(users).values({
                email: user.email.toLowerCase(),
                name: user.name,
                lastname: user.lastname,
                username: user.username.toLowerCase(),
                password: encrypPassword,
                role: user.role,
            });
        });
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