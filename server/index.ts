import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';

const sql = drizzle(process.env.DATABASE_URL!, { schema });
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