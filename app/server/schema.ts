import { boolean, integer, pgEnum, pgTable, text } from "drizzle-orm/pg-core";

export const RoleEnum = pgEnum("roles", ["user", "admin", "superadmin", 'cocinero', 'housekeeper', 'recepcionista']);
export const user = pgTable('user', {

    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    name: text('name').notNull(),
    lastname: text('lastname').notNull(),
    username: text('username').notNull(),
    email: text('email').notNull(),
    password: text('password').notNull(),
    image: text('image'),
    is_active: boolean('is_active').default(true),
    role: RoleEnum('role').default('user'),
    pago: boolean('pago').default(false),
    reserva: boolean('reserva').default(true),
    factura: boolean('factura').default(true),//quienes pueden emitir factura
    credito: boolean('credito').default(true),
    punto_venta: boolean('punto_venta').default(true),
    inventario: boolean('inventario').default(true),
    caja: boolean('caja').default(true),
    egreso: boolean('egreso').default(true),
    configuracion: boolean('configuracion').default(true),
    cliente: boolean('cliente').default(false),
    reporte: integer('reporte').default(1),
    administracion: boolean('administracion').default(false),
    servicio: boolean('servicio').default(true),
    pago_personal: boolean('pago_personal').default(true),
    kiosko: boolean('kiosko').default(true),
    // lavanderia: boolean('lavanderia').default(false),
})