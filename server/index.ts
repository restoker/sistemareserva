import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';

const sql = drizzle({
    connection: {
        connectionString: process.env.DATABASE_URL!,
        ssl: true,
    }
});
if (!sql) throw new Error('No hay ninguna base de datos conectada');
const db = sql;
export default db;

// https://www.youtube.com/watch?v=pQi8asUIbUY
// npx drizzle-kit generate
// npx drizzle-kit migrate
// npx drizzle-kit push
// npx drizzle-kit studio
// npx drizzle-kit studio --host 0.0.0.0
// npx drizzle-kit pull
// npx drizzle-kit check
// npx drizzle-kit up