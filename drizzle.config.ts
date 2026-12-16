import { defineConfig } from "drizzle-kit";
import { config } from 'dotenv';
config({ path: '.env' });
import 'dotenv/config';

export default defineConfig({
    schema: "./server/schema.ts",
    out: './drizzle',
    dialect: "postgresql",
    // dbCredentials: {
    //     host: process.env.DB_HOST!,
    //     port: +process.env.DB_PORT!,
    //     user: process.env.DB_USER!,
    //     password: process.env.DB_PASSWORD!,
    //     database: process.env.DB_NAME!,
    //     ssl: false,
    // }
    // dbCredentials: {
    //     url: 'postgresql://user:8AF731759F0207CBB7F9B1ADDA276DAE8B333AE60DD72F0B8D35656544CF3951@localhost:5432/reservasol',
    // }
    dbCredentials: {
        url: 'postgresql://postgres:mbsdLevQQUHsTIZMVttJtSVDzFFqGuvC@autorack.proxy.rlwy.net:43542/railway',
    }
});