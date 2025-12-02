import {
    boolean,
    date,
    integer,
    pgEnum,
    pgTable,
    real,
    text,
    time,
} from "drizzle-orm/pg-core";

export const RoleEnum = pgEnum("roles", ["saler", "admin", "superadmin", 'recepcionista']);
export const EstadoHabitacionEnum = pgEnum("estado", ["ocupado", "libre", "mantenimiento", "reservado", "limpieza"]);
export const tipoHuespedEnum = pgEnum("tipo_huesped", ["natural", "empresa"]);
// export const EstadoEstadiaEnum = pgEnum("estado_estadia", ["ocupado", ""]);
export const tipoPagoEnum = pgEnum("tipo_pago", ["efectivo", "tarjeta", "deposito", "credito"]);
export const EstadoReservaEnum = pgEnum("estado_reserva", ["no-confirmado", "confirmado", "confirmado-recojo", "cancelado"]);

export const EstadoEstadia = pgEnum("estado_estadia", ["pagado", "pendiente"]);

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
    role: RoleEnum('role').default('recepcionista'),
    // pago: boolean('pago').default(false),
    // reserva: boolean('reserva').default(true),
    // factura: boolean('factura').default(true),//quienes pueden emitir factura
    // credito: boolean('credito').default(true),
    // punto_venta: boolean('punto_venta').default(true),
    // inventario: boolean('inventario').default(true),
    // caja: boolean('caja').default(true),
    // egreso: boolean('egreso').default(true),
    // configuracion: boolean('configuracion').default(true),
    // cliente: boolean('cliente').default(false),
    // reporte: integer('reporte').default(1),
    // administracion: boolean('administracion').default(false),
    // servicio: boolean('servicio').default(true),
    // pago_personal: boolean('pago_personal').default(true),
    // kiosko: boolean('kiosko').default(true),
    // lavanderia: boolean('lavanderia').default(false),
})

export const tipoHabitacion = pgTable('tipo_habitacion', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull(),
    imagenes: text('imagen'),
    precio: real('precio').notNull(),
});

export const nivelHotel = pgTable('nivel_hotel', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nivel: integer('nivel').notNull(),
})

export const habitacion = pgTable('habitacion', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull(),
    descripcion: text('descripcion').notNull(),
    precio: real('precio').notNull(),
    numero: integer('numero').notNull(),
    nivel: integer('nivel').default(1).notNull(),
    estado: EstadoHabitacionEnum('estado').default('libre'),
    is_active: boolean('is_active').default(true),
    capacidad: integer('capacidad').default(1).notNull(),
    imagenes: text('imagenes').array(),
    idTipo: text('idTipo').notNull().references(() => tipoHabitacion.id),
    idNivel: text('idNivel').notNull().references(() => nivelHotel.id),
});

export const agenciasViajes = pgTable('agencias', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull(),
    color: text('color').notNull(),

})

export const tipoDocumento = pgTable('tipo_documento', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull(),
});

export const clienteReservante = pgTable('cliente_reservante', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    tipoHuesped: tipoHuespedEnum('tipo_huesped').default('natural'),
    numeroDocumento: text('numeroDocumento').notNull(),
    nombreCompleto: text('nombreCompleto').notNull(),
    telefono: text('telefono').notNull(),
    direccion: text('direccion').notNull(),
    email: text('email').notNull(),
    pais: text('pais').notNull(),
    observation: text('observation'),
    agenciaViaje: text('agenciaViaje'),
    adicional: real('adicional').default(0),
    tipoDocumentoId: text('tipoDocumento').notNull().references(() => tipoDocumento.id),
    habitacionId: text('habitacion').notNull().references(() => habitacion.id),
});

export const huesped = pgTable('huesped', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    tipoHuesped: tipoHuespedEnum('tipo_huesped').default('natural'),
    numeroDocumento: text('numeroDocumento').notNull(),
    nombreCompleto: text('nombreCompleto').notNull(),
    telefono: text('telefono').notNull(),
    direccion: text('direccion').notNull(),
    email: text('email').notNull(),
    pais: text('pais').notNull(),
    agenciaViaje: text('agenciaViaje'),
    adicional: real('adicional').default(0),
    observation: text('observation'),
    tipoDocumentoId: text('tipoDocumento').notNull().references(() => tipoDocumento.id),
    habitacionId: text('habitacion').notNull().references(() => habitacion.id),
});

export const tipo_pago = pgTable('tipo_pago', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull(),
    estado: boolean('estado').default(true),
});

export const reserva = pgTable('reserva', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    checkIn: boolean('checkIn').default(false),
    fechaEntrada: date('fechaEntrada').notNull(),
    fechaSalida: date('fechaSalida').notNull(),
    estado: EstadoReservaEnum('estado').default('no-confirmado'),
    observacion: text('observacion'),
    adelanto: real('adelanto').default(0),
    pagado: boolean('pagado').default(false),//si el usuario pago todo el costo de la habitacion
    pago: real('pago').notNull(),
    // checkOut: boolean('checkOut').default(false),
    clienteReservanteId: text('clienteReservanteId').notNull().references(() => clienteReservante.id),
    habitacionId: text('habitacionId').notNull().references(() => habitacion.id),
    tipoPagoId: text('tipoPagoId').notNull().references(() => tipo_pago.id),
    userId: text('userId').notNull().references(() => user.id),
});

export const estadia = pgTable('estadia', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    fechaEntrada: date('fechaEntrada').notNull(),
    fechaSalida: date('fechaSalida').notNull(),
    horaEntrada: time('horaEntrada').notNull(),
    horaSalida: time('horaSalida').notNull(),
    estado: EstadoEstadia('estado').default('pendiente'),
    // estado: boolean('estado').default(true),
    observation: text('observation'),
    pago: real('pago').notNull(),
    // checkIn: boolean('checkIn').default(false),
    checkOut: boolean('checkOut').default(false),
    huespedId: text('huespedId').notNull().references(() => huesped.id),
    habitacionId: text('habitacionId').notNull().references(() => habitacion.id),
    tipoPagoId: text('tipoPagoId').notNull().references(() => tipo_pago.id),
    userId: text('userId').notNull().references(() => user.id),
    clienteReservanteId: text('clienteReservanteId').notNull().references(() => clienteReservante.id),
});

export const categoriaProducto = pgTable('categoria_producto', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull(),
    imagen: text('imagen'),
    estado: boolean('estado').default(true),
});

export const producto = pgTable('producto', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull(),
    precio: real('precio').notNull(),
    stock: integer('stock'),
    estado: boolean('estado').default(true),
    categoriaId: text('categoriaId').notNull().references(() => categoriaProducto.id),
});
