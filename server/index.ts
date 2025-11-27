import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';

const sql = drizzle(process.env.DATABASE_URL!);
if (!sql) throw new Error('No hay ninguna base de datos conectada');
export const db = sql;

// npx drizzle-kit generate
// npx drizzle-kit migrate
// npx drizzle-kit push
// npx drizzle-kit studio
// npx drizzle-kit studio --host 0.0.0.0
// npx drizzle-kit pull
// npx drizzle-kit check
// npx drizzle-kit up