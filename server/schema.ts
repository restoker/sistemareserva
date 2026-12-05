import { relations } from "drizzle-orm";
import {
    boolean,
    index,
    integer,
    jsonb,
    pgEnum,
    pgTable,
    primaryKey,
    real,
    serial,
    text,
    timestamp,
    uniqueIndex,
    uuid,
} from "drizzle-orm/pg-core";
import type {
    GuiaRemisionConductor,
    GuiaRemisionDetalleItem,
    GuiaRemisionDireccion,
    GuiaRemisionDocAdicional,
    GuiaRemisionTransportista,
    GuiaRemisionVehiculo,
} from "../types/guia-remision";

export const RoleEnum = pgEnum("roles", ["saler", "admin", "superadmin", 'recepcionista', 'encargado']);
export const EstadoHabitacionEnum = pgEnum("estado", ["ocupado", "libre", "mantenimiento", "reservado", "limpieza"]);
export const tipoHuespedEnum = pgEnum("tipo_huesped", ["natural", "empresa"]);
export const tipoPagoEnum = pgEnum("tipo_pago", ["efectivo", "tarjeta", "deposito", "credito"]);
export const EstadoReservaEnum = pgEnum("estado_reserva", ["no-confirmado", "confirmado", "confirmado-recojo", "cancelado", "tomado"]);
export const EstadoPagoEstadia = pgEnum("estado_pago_estadia", ["pagado", "pendiente"]);
export const EstadoCompra = pgEnum("estado_compra", ["pagado", "pendiente"]);
export const lugarVentaEnum = pgEnum("lugar_venta", ["botica", "restaurante", "bar", "lavanderia", "market"]);
export const EstadoEstadia = pgEnum("estado_estadia", ["normal", "transferencia", "cancelada"]);//verifica si la estadia sigue el rumbo normal de alquiler o fue cancelada, o transferida a otra habitacion
export const tipoComprobantePagoEnum = pgEnum("tipo_comprobante_pago", ["ticket", "boleta", "factura", "recivo-honorario"]);
export const motivoEgresoEnum = pgEnum("motivo_egreso", ["compras", "servicios", "remuneracion", "administrativo", "caja-fuerte"]);
export const estadoIngresoEnum = pgEnum("estado_ingreso", ["activo", "anulado"]);
export const estadoEgresoEnum = pgEnum("estado_egreso", ["activo", "anulado"]);
export const estadoCajaEnum = pgEnum("estado_caja", ["abierto", "cerrado"]);
export const tipeTransactionEnum = pgEnum('typeTransaction', ['IN', 'OUT']);
export const generoEnum = pgEnum("genero", ["M", "F", "O"]);
export const motivoViajeEnum = pgEnum("motivo_viaje", ["turismo", "negocios", "otro"]);
export const tipoNotaElectronicaEnum = pgEnum("tipo_nota_electronica", ["07", "08"]);
export const modalidadTrasladoEnum = pgEnum("modalidad_traslado", ["01", "02"]); // Catálogo 18 SUNAT: 01 Público | 02 Privado
export const unidadPesoGuiaEnum = pgEnum("unidad_peso_guia", ["KGM", "TNE"]);

export const users = pgTable('user', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    name: text('name').notNull(),
    lastname: text('lastname').notNull(),
    username: text('username').notNull().unique(),
    email: text('email').notNull(),
    password: text('password').notNull(),
    image: text('image'),
    firma: text('firma'),
    is_active: boolean('is_active').default(true),
    role: RoleEnum('role').default('recepcionista'),
})

export const twoFactorTokens = pgTable("twoFactorToken",
    {
        id: text("id").notNull().$defaultFn(() => crypto.randomUUID()),
        token: text("token").notNull(),
        expires: timestamp("expires", { mode: "date" }).notNull(),
        email: text('email').notNull(),
        userId: text('userId').references(() => users.id, { onDelete: 'cascade' }),
    },
    (vt) => [
        primaryKey({
            columns: [vt.id, vt.token],
        })
    ],
);

export const tipoHabitacion = pgTable('tipo_habitacion', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull().unique(),
    imagen: text('imagen'),
    // precio: real('precio').notNull(),
});

export const nivelHotel = pgTable('nivel_hotel', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nivel: integer('nivel').notNull(),
});

export const amenities = pgTable('amenities', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull().unique(),
    imagen: text('imagen'),
});

export const habitacion = pgTable('habitacion', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre'),
    descripcion: text('descripcion'),
    precio: real('precio').notNull(),
    numero: integer('numero').notNull().unique(),
    nivel: integer('nivel').default(1).notNull(),
    estado: EstadoHabitacionEnum('estado').default('libre'),
    is_active: boolean('is_active').default(true),
    capacidad: integer('capacidad').default(1).notNull(),
    imagenes: text('imagenes').array(),
    idTipo: text('idTipo').notNull().references(() => tipoHabitacion.id),
    // amenitie: text('amenitie').notNull().references(() => amenities.id, { onDelete: 'cascade' }),
    // idNivel: text('idNivel').notNull().references(() => niveltel.id),
});

export const empresa = pgTable('empresa', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull(),
    direccion: text('direccion').notNull().unique(),
    razonSocial: text('razonSocial').notNull(),
    ruc: text('ruc').notNull(),
    telefono: text('telefono').notNull(),
    email: text('email').notNull(),
    igv: real('igv').notNull(),
    ciudad: text('ciudad').notNull(),
    usuarioSol: text('usuarioSol'),
    haveCert: boolean('haveCert').default(false),
    claveSol: text('claveSol'),
    passwordCertificadoDigital: text('passwordCertificadoDigital'),
    produccion: boolean('produccion').default(false),
    color: text('color'),
    rubro: text('rubro'),
    logo: text('logo'),
    pathCert: text('pathCert'),
    clienteId: text('clienteId'),//para emitir notas de credito sunat
    clienteSecret: text('clienteSecret'),//para emitir notas de credito sunat
    ubigeo: text('ubigeo'),//para emitir notas de credito sunat
    provincia: text('provincia'),//para emitir notas de credito sunat
    distrito: text('distrito'),//para emitir notas de credito sunat
    departamento: text('departamento'),//para emitir notas de credito sunat
    isActive: boolean('isActive').default(true),
    createdAt: timestamp('createdAt', { withTimezone: true }).defaultNow(),
})

export const amenitiesHabitacion = pgTable('amenities_habitacion', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    habitacionId: text('habitacionId').notNull().references(() => habitacion.id),
    amenitiesId: text('amenitiesId').notNull().references(() => amenities.id),
})

export const agenciasViajes = pgTable('agencias', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull(),
    ruc: text('ruc').unique(),
    color: text('color').notNull(),
})

export const tipoDocumento = pgTable('tipo_documento', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull(),
});

export const pais = pgTable('pais', {
    id: text("id")
        .primaryKey(),
    nombre: text('nombre').notNull(),
});

export const clienteReservante = pgTable('cliente_reservante', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    tipoHuesped: tipoHuespedEnum('tipo_huesped').default('natural'),
    numeroDocumento: text('numeroDocumento').notNull().unique(),
    nombreCompleto: text('nombreCompleto').notNull(),
    telefono: text('telefono').notNull().unique(),
    direccion: text('direccion'),
    email: text('email'),
    // pais: text('pais').notNull().references(() => pais.id),
    agenciaViaje: text('agenciaViaje'),
    habitualidad: integer('habitualidad').default(0),//con cuanta frecuencia hace una reservacion
    observation: text('observation'),
    tipoDocumentoId: text('tipoDocumento').notNull().references(() => tipoDocumento.id),
    // habitacionId: text('habitacion').notNull().references(() => habitacion.id),
});

export const huesped = pgTable('huesped', {
    id: integer('id')
        .primaryKey()
        .generatedAlwaysAsIdentity({ startWith: 1, increment: 1 }),
    tipoHuesped: tipoHuespedEnum('tipo_huesped').default('natural'),
    edad: integer('edad').notNull(),
    genero: generoEnum('genero').notNull(),
    numeroDocumento: text('numeroDocumento').notNull(),
    nombreCompleto: text('nombreCompleto').notNull(),
    // telefono: text('telefono').notNull().unique(),
    telefono: text('telefono'),//tomar en consideracion que este campo no puede ser nulo ni repetido
    direccion: text('direccion'), /** nuevos campos  ----------*/
    ciudad: text('ciudad'), /** nuevos campos */
    procedencia: text('procedencia'), /** nuevos campos */
    destino: text('destino'), /** nuevos campos */
    medioTransporte: text('medioTransporte'), /** nuevos campos ----------*/
    motivoViaje: motivoViajeEnum('motivoViaje').default('otro'), /** nuevos campos ----------*/
    email: text('email'),
    saldo: real('saldo').default(0),
    times: integer('times').default(0), //cantidad de veces que el huesped se aloja en el hotel
    agenciaViaje: text('agenciaViaje'),
    adicional: real('adicional').default(0),
    facurarNumeroDocumento: text('facurarNumeroDocumento'),//el ruc de la empresa, si es que es empresa
    facurarRazonSocial: text('facurarRazonSocial'),
    facurarDireccion: text('facurarDireccion'),
    facurarEmail: text('facurarEmail'),
    facurarTelefono: text('facurarTelefono'),
    firma: text('firma'),
    firmaRecepcionista: text('firmaRecepcionista'),
    documentoEscaneado: text('documentoEscaneado'),//el documento de identidad escaneado del huesped
    observation: text('observation'),
    fechaIngresoPais: timestamp('fechaIngresoPais'),
    pais: text('pais').notNull().references(() => pais.id),
    paisResidencia: text('paisResidencia').notNull().references(() => pais.id),
    tipoDocumentoId: text('tipoDocumento').notNull().references(() => tipoDocumento.id),
    habitacionId: text('habitacion').notNull().references(() => habitacion.id),
    estadiaId: text('estadiaId').notNull().references(() => estadia.id),
}, (table) => [index('huesped_numeroDocumento').on(table.numeroDocumento),]);

export const tipoPago = pgTable('tipoPago', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull(),
    estado: boolean('estado').default(true),
});
// export const recojo = pgTable('recojo', {
//     id: text("id")
//         .primaryKey()
//         .$defaultFn(() => crypto.randomUUID()),
//     nombre: text('nombre').notNull(),
//     estado: boolean('estado').default(true),
//     precio: 
// })
export const reserva = pgTable('reserva', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    // checkIn: boolean('checkIn').default(false),
    fechaEntrada: timestamp('fechaEntrada', { withTimezone: true }).notNull(),
    fechaSalida: timestamp('fechaSalida', { withTimezone: true }).notNull(),
    indice: real('indice').notNull(),
    // horaEntrada: time('horaEntrada').notNull(),
    // horaSalida: time('horaSalida').notNull(),
    isReingreso: boolean('isReingreso').default(false),//indica si la reserva tiene reingreso
    reingresoId: text('isReingresoId'),//identificador unico de la reserva y el reingreso
    estado: EstadoReservaEnum('estado').default('no-confirmado'),
    observacion: text('observacion'),
    adelanto: real('adelanto').default(0),
    precioAcordado: real('precioAcordado').notNull(),
    duracion: integer('duracion'),
    color: text('color'),
    // pagado: boolean('pagado').default(false),//si el usuario pago todo el costo de la habitacion
    pago: real('pago').notNull(),
    precioRecojo: real('precioRecojo').default(0),
    precioTraslado: real('precioTraslado').default(0),
    horaRecojo: timestamp('horaRecojo', { withTimezone: true }),
    clienteReservanteId: text('clienteReservanteId').notNull().references(() => clienteReservante.id),
    habitacionId: text('habitacionId').notNull().references(() => habitacion.id),
    tipoPagoId: text('tipoPagoId').notNull().references(() => tipoPago.id),
    userId: text('userId').notNull().references(() => users.id),
    comprobantePagoId: integer('comprobantePagoId').references(() => comprobantePago.id),
});

export const estadia = pgTable('estadia', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    fechaEntrada: timestamp('fechaEntrada', { withTimezone: true }).notNull(),
    fechaSalida: timestamp('fechaSalida', { withTimezone: true }).notNull(),
    // horaEntrada: timestamp('horaEntrada', { withTimezone: true }).notNull(),
    // horaSalida: timestamp('horaSalida', { withTimezone: true }).notNull(),
    adelanto: real('adelanto').default(0),
    estadoPago: EstadoPagoEstadia('estado').notNull(),
    precioAcordado: real('precioAcordado').notNull(),
    estadia: EstadoEstadia('estadia').default('normal'),
    observation: text('observation'),
    pago: real('pago').notNull(),
    checkOut: boolean('checkOut').default(false),
    numeroPersonas: integer('numeroPersonas').default(1),
    // huespedId: text('huespedId').notNull().references(() => huesped.id),
    habitacionId: text('habitacionId').notNull().references(() => habitacion.id),
    tipoPagoId: text('tipoPagoId').notNull().references(() => tipoPago.id),
    createdByUserId: text('createdByUserId').references(() => users.id),
    modifiedByUserId: text('modifiedByUserId').references(() => users.id),
    clienteReservanteId: text('clienteReservanteId').references(() => clienteReservante.id),// esto no debe existir, se debe de crear primero la estadia y luego establecer al huespedId
    comprobantePagoId: integer('comprobantePagoId').references(() => comprobantePago.id),
});

export const categoriaProducto = pgTable('categoria_producto', { //bazar(gaseosas, cervezas, dulces, etc) - restaurante - Bar - lavanderia - gimnasio - farmacia 
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull().unique(),
    activo: boolean('activo').default(true),
});

export const lugarVenta = pgTable('lugarVenta', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull().unique(),
    activo: boolean('activo').default(true),
    imagen: text('imagen'),
});

export const producto = pgTable('producto', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull().unique(),
    precioVenta: real('precioVenta').notNull(),
    precioTurista: real('precioTurista').notNull(),
    precioPersonal: real('precioPersonal').notNull(),
    // igv: real('igv').notNull(),
    precioCompra: real('precioCompra').notNull(),
    stock: integer('stock').notNull(),
    activo: boolean('activo').default(true),
    imagen: text('imagen'),
    // marca: text('marca'),
    // detalle: text('detalle'),
    // egreso: integer('egreso').default(0),
    // ingreso: integer('ingreso').default(0),
    lugarVentaId: text('lugarVentaId').notNull().references(() => lugarVenta.id),
    proveedorId: text('proveedorId').notNull().references(() => proveedores.id),
    categoriaId: text('categoriaId').notNull().references(() => categoriaProducto.id),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).defaultNow(),
    createdByUserId: text('createdByUserId').references(() => users.id),
    modifiedByUserId: text('modifiedByUserId').references(() => users.id),
});

export const proveedores = pgTable('proveedores', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    numeroDocumento: text('numeroDocumento').unique(),
    nombre: text('nombre').notNull(),
    direccion: text('direccion'),
    razonSocial: text('razonSocial'),
    telefono: text('telefono'),
    email: text('email'),
    activo: boolean('activo').default(true),
    tipoDocumentoId: text('tipoDocumento').references(() => tipoDocumento.id),
});

export const adicional = pgTable('adicional', {
    id: uuid('id').defaultRandom().primaryKey(),
    observacion: text('observacion').notNull(),
    cantidad: integer('cantidad').notNull(),
    precio: real('precio').notNull(),
    isActive: boolean('isActive').default(true),
    isPaid: boolean('isPaid').default(false),
    total: real('total'),
    habitacionId: text('habitacionId').notNull().references(() => habitacion.id),
    productoId: text('productoId').notNull().references(() => producto.id),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).defaultNow(),
    createdByUserId: text('createdByUserId').references(() => users.id),
    habitacionAlquilerId: text('habitacionAlquilerId').references(() => habitacionAlquiler.id),
    ventaId: integer('ventaId').notNull().references(() => venta.id),
    estadiaId: text('estadiaId').references(() => estadia.id),
}
    //, (table) => [
    //    primaryKey({ columns: [table.productoId, table.habitacionId] })
    //]
);

export const ingreso = pgTable('ingreso', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    monto: real('monto').notNull(),
    descripcion: text('descripcion').notNull(),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).defaultNow(),
    estado: estadoIngresoEnum('estado').default('activo'),
    otros: boolean('otros').default(false),
    cajaId: text('cajaId').notNull().references(() => caja.id),
    createdByUserId: text('createdByUserId').references(() => users.id),
    tipoPagoId: text('tipoPagoId').notNull().references(() => tipoPago.id),
    comprobantePagoId: integer('comprobantePagoId').references(() => comprobantePago.id),
    isfromAdelanto: boolean('isfromAdelanto').default(false),
});

export const egreso = pgTable('egreso', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    motivo: motivoEgresoEnum('motivo').notNull(),
    tipoDocumento: tipoComprobantePagoEnum('tipoDocumento'),
    serie: text('serie'),
    numero: text('numero'),
    fecha: timestamp('fecha', { mode: 'date', withTimezone: true }),
    descripcion: text('descripcion').notNull(),
    monto: real('monto').notNull(),
    estado: estadoEgresoEnum('estado').default('activo'),
    cajaId: text('cajaId').notNull().references(() => caja.id),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).defaultNow(),
    createdByUserId: text('createdByUserId').references(() => users.id),
});

export const adelantoHabitacion = pgTable('adelantoHabitacion', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    monto: real('monto').notNull(),
    descripcion: text('descripcion').notNull(),
    activo: boolean('activo').default(true),
    reservaId: text('reservaId').references(() => reserva.id),
    createdAt: timestamp('createdAt', { mode: 'date', withTimezone: true }).defaultNow(),
    cajaId: text('cajaId').notNull().references(() => caja.id),
    roomId: text('roomId').notNull().references(() => habitacion.id),
    createdByUserId: text('createdByUserId').references(() => users.id),
    tipoPagoId: text('tipoPagoId').notNull().references(() => tipoPago.id),
    comprobantePagoId: integer('comprobantePagoId').references(() => comprobantePago.id),
    estadiaId: text('estadiaId').references(() => estadia.id),
});

export const venta = pgTable('venta', {
    id: serial("id").primaryKey(),
    cliente: text('cliente'),
    numeroDocument: text('numeroDocumento'),
    direccion: text('direccion'),
    isTemporal: boolean('isTemporal').default(false),
    cajaId: text('cajaId').notNull().references(() => caja.id),
    tipoDocumento: text('tipoDocumento').references(() => tipoDocumento.id),
    tipoDePagoId: text('tipoDePago').notNull().references(() => tipoPago.id),
    lugarVentaId: text('lugarVentaId').notNull().references(() => lugarVenta.id),
    comprobantePagoId: integer('comprobantePagoId').notNull().references(() => comprobantePago.id),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { mode: 'date', withTimezone: true }).defaultNow(),
    createdByUserId: text('createdByUserId').references(() => users.id),
});

export const productoVenta = pgTable('productoVenta', {
    id: serial("id").primaryKey(),
    cantidad: integer('cantidad').notNull(),
    precio: real('precio').notNull(),
    productoId: text('productoId').notNull().references(() => producto.id),
    ventaId: integer('ventaId').notNull().references(() => venta.id),
    createdByUserId: text('createdByUserId').references(() => users.id),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).notNull().defaultNow(),
});

export const habitacionAlquiler = pgTable('habitacionAlquiler', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    total: real('total').notNull(),
    recivio: real('recivio').notNull(), // lo que paga el cliente al hacer el checkout incluye el descuento
    descuento: real('descuento').notNull(),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).notNull().defaultNow(),
    updateAt: timestamp('updated_at', { mode: 'date', withTimezone: true }).defaultNow(),
    comprobantePagoId: integer('comprobantePagoId').notNull().references(() => comprobantePago.id),
    habitacionId: text('habitacionId').notNull().references(() => habitacion.id),
    tipoPagoId: text('tipoPagoId').notNull().references(() => tipoPago.id),
    cajaId: text('cajaId').notNull().references(() => caja.id),
    createdByUserId: text('createdByUserId').references(() => users.id),
});

export const kardex = pgTable('kardex', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    quantity: integer('quantity').notNull(), // Positive for incoming, negative for outgoing
    valance: integer('valance').notNull(),
    precio: real('precio').notNull(),
    type: tipeTransactionEnum('type').notNull(), // 'IN' or 'OUT'
    reference: text('reference'), // e.g., Invoice #
    createdAt: timestamp('created_at').defaultNow().notNull(),
    productId: text('product_id').references(() => producto.id),
});

export const tipoComprobantePago = pgTable('tipoComprobantePago', {
    id: serial("id").primaryKey(),
    nombre: text('nombre').notNull(),
    estado: boolean('estado').default(true),
    serie: text('series').notNull(), //si es ticker la serie es: T001, si es boleta B001, si es factura F001, liquidacion de compra es E001.
    numero: text('numero').notNull(),
    nombreSunat: text('nombre_sunat'),
    correlative: integer('correlative').notNull(),
});

export const comprobantePago = pgTable('comprobantePago', {
    id: serial("id").primaryKey(),
    numero: text('numero').notNull(),
    monto: real('monto').notNull(),
    estado: boolean('estado').default(true),
    direccion: text('direccion'),
    telefono: text('telefono'),
    numeroDocumento: text('numeroDocumento'),
    nombre: text('nombre'),
    // hash, xml, cdr, sunat_code, estado_sunat, tipo_operacion ni moneda ,
    hash: text('hash'),//para almacenar respuesta de la sunat
    xml: text('xml'),//para almacenar respuesta de la sunat
    cdr: text('cdr'),//para almacenar respuesta de la sunat
    sunatCode: text('sunat_code'),//para almacenar respuesta de la sunat
    estadoSunat: text('estado_sunat'),//para almacenar respuesta de la sunat
    tipoOperacion: text('tipo_operacion'),//para almacenar respuesta de la sunat
    moneda: text('moneda'),//para almacenar respuesta de la sunat
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).notNull().defaultNow(),
    updateAt: timestamp('updated_at', { mode: 'date', withTimezone: true }).defaultNow(),
    createdByUserId: text('createdByUserId').references(() => users.id),
    tipoDocumentoId: text('tipoDocumentoId').references(() => tipoDocumento.id),
    tipoComprobantePagoId: integer('tipoComprobantePagoId').notNull().references(() => tipoComprobantePago.id),
});

export interface NotaElectronicaDetalleItem {
    codProducto: string;
    codProdSunat?: string | null;
    unidad: string;
    cantidad: number;
    descripcion: string;
    mtoValorUnitario: number;
    mtoBaseIgv: number;
    porcentajeIgv: number;
    igv: number;
    tipAfeIgv: '10' | '20' | '30' | '40';
    totalImpuestos: number;
    mtoValorVenta: number;
    mtoPrecioUnitario: number;
}

export const notaElectronica = pgTable('notaElectronica', {
    id: serial("id").primaryKey(),
    tipoDoc: tipoNotaElectronicaEnum('tipo_doc').notNull(), // '07' Nota de Crédito | '08' Nota de Débito
    serie: text('serie').notNull(), // FC01, BC01, FD01, BD01
    numero: text('numero').notNull(),
    tipDocAfectado: text('tip_doc_afectado').notNull(), // '01' Factura | '03' Boleta
    numDocAfectado: text('num_doc_afectado').notNull(), // Ej. F001-00000125
    codMotivo: text('cod_motivo').notNull(), // Catálogo 09 (NC) | Catálogo 10 (ND)
    desMotivo: text('des_motivo').notNull(),
    moneda: text('moneda').notNull().default('PEN'),
    subtotal: real('subtotal').notNull().default(0),
    igv: real('igv').notNull().default(0),
    monto: real('monto').notNull(),
    detalles: jsonb('detalles').$type<NotaElectronicaDetalleItem[]>().notNull().default([]),
    clienteNombre: text('cliente_nombre').notNull(),
    clienteNumeroDocumento: text('cliente_numero_documento').notNull(),
    clienteTipoDocumentoId: text('cliente_tipo_documento_id').references(() => tipoDocumento.id),
    estado: boolean('estado').default(true),
    hash: text('hash'),
    xml: text('xml'),
    cdr: text('cdr'),
    sunatCode: text('sunat_code'),
    estadoSunat: text('estado_sunat'), // ACEPTADO | OBSERVADO | EXCEPCION | RECHAZADO
    observacionesSunat: jsonb('observaciones_sunat').$type<string[]>().default([]),
    comprobanteAfectadoId: integer('comprobante_afectado_id')
        .notNull()
        .references(() => comprobantePago.id),
    tipoComprobantePagoId: integer('tipo_comprobante_pago_id')
        .notNull()
        .references(() => tipoComprobantePago.id),
    createdByUserId: text('created_by_user_id').references(() => users.id),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { mode: 'date', withTimezone: true }).defaultNow(),
},
    (table) => [
        index('idx_nota_electronica_comprobante_afectado').on(table.comprobanteAfectadoId),
        index('idx_nota_electronica_estado_sunat').on(table.estadoSunat),
        index('idx_nota_electronica_tipo_doc').on(table.tipoDoc),
    ]
);

export const guiaRemision = pgTable('guiaRemision', {
    id: serial("id").primaryKey(),
    version: text('version').notNull().default('2022'),
    tipoDoc: text('tipo_doc').notNull().default('09'), // Catálogo 01: 09 Guía de Remisión Remitente
    serie: text('serie').notNull(), // Ej. T001
    numero: text('numero').notNull(), // Ej. 00000001
    fechaEmision: timestamp('fecha_emision', { mode: 'date', withTimezone: true }).notNull().defaultNow(),
    observacion: text('observacion'),
    // Destinatario
    destinatarioTipoDoc: text('destinatario_tipo_doc').notNull(), // Catálogo 06: 0, 1, 4, 6, 7
    destinatarioNumDoc: text('destinatario_num_doc').notNull(),
    destinatarioNombre: text('destinatario_nombre').notNull(),
    destinatarioTipoDocumentoId: text('destinatario_tipo_documento_id').references(() => tipoDocumento.id),
    // Datos clave de traslado (Catálogo 20 / Catálogo 18 SUNAT)
    codTraslado: text('cod_traslado').notNull(),
    desTraslado: text('des_traslado'),
    modTraslado: modalidadTrasladoEnum('mod_traslado').notNull(), // '01' Público | '02' Privado
    fecTraslado: timestamp('fec_traslado', { mode: 'date', withTimezone: true }).notNull(),
    pesoTotal: real('peso_total').notNull(),
    undPesoTotal: unidadPesoGuiaEnum('und_peso_total').notNull().default('KGM'),
    numBultos: integer('num_bultos'),
    indicadores: jsonb('indicadores').$type<string[]>().notNull().default([]),
    // Logística y bienes (JSONB tipado GRE 2022)
    partida: jsonb('partida').$type<GuiaRemisionDireccion>().notNull(),
    llegada: jsonb('llegada').$type<GuiaRemisionDireccion>().notNull(),
    transportista: jsonb('transportista').$type<GuiaRemisionTransportista | null>(),
    vehiculo: jsonb('vehiculo').$type<GuiaRemisionVehiculo | null>(),
    choferes: jsonb('choferes').$type<GuiaRemisionConductor[]>().notNull().default([]),
    addDocs: jsonb('add_docs').$type<GuiaRemisionDocAdicional[]>().notNull().default([]),
    detalles: jsonb('detalles').$type<GuiaRemisionDetalleItem[]>().notNull().default([]),
    // Estado y SUNAT GRE REST (ticket asíncrono + CDR)
    estado: boolean('estado').default(true),
    ticket: text('ticket'),
    hash: text('hash'),
    xml: text('xml'),
    cdr: text('cdr'),
    sunatCode: text('sunat_code'),
    estadoSunat: text('estado_sunat'), // EN_PROCESO | ACEPTADO | OBSERVADO | EXCEPCION | RECHAZADO
    observacionesSunat: jsonb('observaciones_sunat').$type<string[]>().default([]),
    // Relaciones
    comprobantePagoId: integer('comprobante_pago_id').references(() => comprobantePago.id),
    tipoComprobantePagoId: integer('tipo_comprobante_pago_id')
        .notNull()
        .references(() => tipoComprobantePago.id),
    createdByUserId: text('created_by_user_id').references(() => users.id),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { mode: 'date', withTimezone: true }).defaultNow(),
},
    (table) => [
        uniqueIndex('uq_guia_remision_serie_numero').on(table.serie, table.numero),
        index('idx_guia_remision_estado_sunat').on(table.estadoSunat),
        index('idx_guia_remision_ticket').on(table.ticket),
        index('idx_guia_remision_comprobante_pago').on(table.comprobantePagoId),
        index('idx_guia_remision_fec_traslado').on(table.fecTraslado),
    ]
);

//comment this code
/*
export const cajero = pgTable('cajero', {
    id: serial("id").primaryKey(),
    userId: text('userId').notNull().references(() => users.id),
    fechaApertura: timestamp('fecha_apertura', { mode: 'date', withTimezone: true }),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).notNull().defaultNow(),
    activo: boolean('activo').default(false),
});
*/
export const caja = pgTable('caja', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    fechaApertura: timestamp('fecha_apertura', { mode: 'date', withTimezone: true }).defaultNow(),
    fechaCierre: timestamp('fecha_cierre', { mode: 'date', withTimezone: true }),
    montoApertura: real('monto_apertura').notNull(),
    montoCierre: real('monto_cierre'),
    estado: estadoCajaEnum('estado').default('cerrado'),
    userId: text('userId').notNull().references(() => users.id),
    fechaCreada: timestamp('fecha_creada', { mode: 'date', withTimezone: true }),
});

// export const cajaOptimized = pgTable('caja_optimized', {
//     id: text("id")
//         .primaryKey()
//         .$defaultFn(() => crypto.randomUUID()),
//     fechaApertura: timestamp('fecha_apertura', { mode: 'date', withTimezone: true }).defaultNow(),
//     fechaCierre: timestamp('fecha_cierre', { mode: 'date', withTimezone: true }),
//     montoApertura: real('monto_apertura').notNull(),
//     montoCierre: real('monto_cierre'),
//     ingresos: real('ingresos').default(0),
//     egresos: real('egresos').default(0),
//     ingresosYape: real('ingresos_yape').default(0),
//     egresosYape: real('egresos_yape').default(0),
//     ingresosEfectivo: real('ingresos_efectivo').default(0),
//     egresosEfectivo: real('egresos_efectivo').default(0),
//     ingresosTarjeta: real('ingresos_tarjeta').default(0),
//     egresosTarjeta: real('egresos_tarjeta').default(0),
//     otrosIngresos: real('otros_ingresos').default(0),
//     otrosEgresos: real('otros_egresos').default(0),
//     ingresosPlin: real('ingresos_plin').default(0),
//     egresosPlin: real('egresos_plin').default(0),
//     estado: estadoCajaEnum('estado').default('cerrado'),
//     userId: text('userId').notNull().references(() => users.id),
//     fechaCreada: timestamp('fecha_creada', { mode: 'date', withTimezone: true }),
// })

// compras que se hacen a proveedores.
export const compras = pgTable('compras', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    monto: real('monto').notNull(),
    numeroComprobante: text('numeroComprobante').notNull(),
    isACredito: boolean('isACredito').default(false),
    numeroDiasCredito: integer('numeroDiasCredito'),
    fechaComprobante: timestamp('fechaComprobante', { mode: 'date', withTimezone: true }),
    estado: EstadoCompra('estado').default('pendiente'),
    tipoComprobantePagoId: integer('tipoComprobantePagoId').notNull().references(() => tipoComprobantePago.id),
    userId: text('userId').notNull().references(() => users.id),
    cajaId: text('cajaId').notNull().references(() => caja.id),
    proveedor: text('proveedor').references(() => proveedores.id).notNull(),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).defaultNow(),
});

export const productoCompra = pgTable('productoCompra', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    productoId: text('productoId').notNull().references(() => producto.id),
    compraId: text('compraId').notNull().references(() => compras.id),
    cantidad: integer('cantidad').notNull(),
    precioCompra: real('precioCompra').notNull(),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).defaultNow(),
});

export const recojo = pgTable('recojo', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    hora: timestamp('hora').notNull(),
    precio: real('precio').notNull(),
    isPaid: boolean('isPaid').default(false),
    esSoloTraslado: boolean('esSoloTraslado').default(false), //si el servicio es unicamente traslado
    traslado: boolean('traslado').default(false),//indica si el recojo es con traslado es decir, traslado y recojo
    // cliente: text('cliente').notNull(),
    observacion: text('observacion').notNull(),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).defaultNow(),
    isActive: boolean('isActive').default(true),
    roomId: text('roomId').notNull().references(() => habitacion.id),
    tipoPagoRecojoId: text('tipoPagoRecojoId').references(() => tipoPago.id),
    reservaId: text('reservaId').references(() => reserva.id),
    estanciaId: text('estanciaId').references(() => estadia.id),
    comprobantePagoId: integer('comprobantePagoId').references(() => comprobantePago.id),
    cajaId: text('cajaId').references(() => caja.id),
});

export const procesoScanner = pgTable('procesoScanner', {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    correlativo: integer('correlativo').notNull().default(1),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).defaultNow(),
    isActive: boolean('isActive').default(true),
    nombre: text('nombre').notNull(),
    apellidos: text('apellidos').notNull(),
    numeroDocumento: text('numeroDocumento').notNull(),
    tipoDocumentoId: text('tipoDocumentoId').notNull(),
    telefono: text('telefono').notNull(),
    email: text('email'),
    direccion: text('direccion'),
    pais: text('pais'),
    edad: integer('edad').notNull(),
    genero: text('genero').notNull(),
    firma: text('firma').notNull(),
    firmaRecepcionista: text('firmaRecepcionista').notNull(),
});

export const tokenHuesped = pgTable("tokenHuesped",
    {
        id: text("id").notNull().$defaultFn(() => crypto.randomUUID()),
        token: text("token").notNull(),
        expires: timestamp("expires", { mode: "date" }).notNull(),
        // email: text('email').notNull(),
        contador: integer('contador').default(0),
        maxPersonas: integer('maxPersonas').default(1),
        isActive: boolean('isActive').default(true),
        roomId: text('roomId').references(() => habitacion.id, { onDelete: 'cascade' }),
    },
    (vt) => [
        primaryKey({
            columns: [vt.id, vt.token],
        })
    ],
);

export const temporalInfoHuesped = pgTable("temporalInfoHuesped", {
    id: text("id").notNull().$defaultFn(() => crypto.randomUUID()),
    nombre: text('nombre').notNull(),
    apellidos: text('apellidos').notNull(),
    numeroDocumento: text('numeroDocumento').notNull(),
    tipoDocumentoId: text('tipoDocumentoId').notNull(),
    telefono: text('telefono').notNull(),
    email: text('email').notNull(),
    direccion: text('direccion').notNull(),
    pais: text('pais').notNull(),
    ciudad: text('ciudad').notNull(),
    procedencia: text('procedencia').notNull(),
    edad: integer('edad').notNull(),
    genero: generoEnum('genero').notNull(),
    firma: text('firma').notNull(),
    firmaRecepcionista: text('firmaRecepcionista').notNull(),
    motivoViaje: text('motivoViaje'),
    destino: text('destino'),
    medioTransporte: text('medioTransporte'),
    documentoAdjunto: text('documentoAdjunto'),
    numeroPersona: integer('numeroPersona').default(1),
    tokenId: text('tokenId'),
    paisResidencia: text('paisResidencia').notNull(),
    roomId: text('roomId').references(() => habitacion.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { mode: 'date', withTimezone: true }).defaultNow(),
    isActive: boolean('isActive').default(true),
}
);
// export const tipoProcesoVenta = pgTable('tipoProcesoVenta', {
//     id: text("id")
//         .primaryKey()
//         .$defaultFn(() => crypto.randomUUID()),
//     nombre: text('nombre').notNull(),
// })
// export const ameHabitacionRelations = relations(amenitiesHabitacion, ({ one, many }) => ({
//     habitacion: one(habitacion, {
//         fields: [amenitiesHabitacion.habitacionId],
//         references: [habitacion.id],
//     }),
//     amenities: many(amenities, {
//         relationName: 'amenities_habitacion_amenitie_relacion',
//     }),
// }))

export const amenitiesRelations = relations(amenities, ({ many }) => ({
    // habitaciones: many(habitacion, {
    //     relationName: 'habitacion_amenities',
    // }),
    amenitiesHabitacion: many(amenitiesHabitacion, {
        relationName: 'amenities_habitacion_amenitie_relacion',
    }),
}));

export const habitacionesRelations = relations(habitacion, ({ one, many }) => ({
    tipoHabitacion: one(tipoHabitacion, {
        fields: [habitacion.idTipo],
        references: [tipoHabitacion.id],
        relationName: 'habitacion_tipoHabitacion',
    }),
    // nivelHotel: one(nivelHotel, {
    //     fields: [habitacion.idNivel],
    //     references: [nivelHotel.id],
    //     relationName: 'habitacion_nivelHotel',
    // }),
    reservas: many(reserva, {
        relationName: 'habitacion_reservas',
    }),
    amenitiesHabitacion: many(amenitiesHabitacion, {
        relationName: 'amenities_habitacion_habitacion_relation',
    }),
    huesped: many(huesped, {
        relationName: 'huesped_habitacion',
    }),
    adicionales: many(adicional, {
        relationName: 'adicional_habitacion',
    }),
    estadias: many(estadia, {
        relationName: 'estadia_habitacion',
    }),
    adelantos: many(adelantoHabitacion, {
        relationName: 'adelantoHabitacion_habitacion',
    }),
}));

export const amenitiesHabitacionRelations = relations(amenitiesHabitacion, ({ one }) => ({
    habitacion: one(habitacion, {
        fields: [amenitiesHabitacion.habitacionId],
        references: [habitacion.id],
        relationName: 'amenities_habitacion_habitacion_relation',
    }),
    amenities: one(amenities, {
        fields: [amenitiesHabitacion.amenitiesId],
        references: [amenities.id],
        relationName: 'amenities_habitacion_amenitie_relacion',
    }),
}));

export const tipoHabitacionRelations = relations(tipoHabitacion, ({ one, many }) => ({
    habitaciones: many(habitacion, {
        relationName: 'habitacion_tipoHabitacion',
    }),
}));

export const reservaRelations = relations(reserva, ({ one, many }) => ({
    habitacion: one(habitacion, {
        fields: [reserva.habitacionId],
        references: [habitacion.id],
        relationName: 'habitacion_reservas',
    }),
    clienteReservante: one(clienteReservante, {
        fields: [reserva.clienteReservanteId],
        references: [clienteReservante.id],
        relationName: 'clienteReservante_reservas',
    }),
    recojo: one(recojo, {
        fields: [reserva.id],
        references: [recojo.reservaId],
        relationName: 'recojo_reserva',
    }),
    comprobantePago: one(comprobantePago, {
        fields: [reserva.comprobantePagoId],
        references: [comprobantePago.id],
        relationName: 'comprobantePago_reserva',
    }),
    tipoPago: one(tipoPago, {
        fields: [reserva.tipoPagoId],
        references: [tipoPago.id],
        relationName: 'tipoPago_reserva',
    }),
    userReservante: one(users, {
        fields: [reserva.userId],
        references: [users.id],
        relationName: 'user_reserva',
    }),
}));

export const estadiaRelations = relations(estadia, ({ one, many }) => ({
    habitacion: one(habitacion, {
        fields: [estadia.habitacionId],
        references: [habitacion.id],
        relationName: 'estadia_habitacion',
    }),
    huespedes: many(huesped, {
        relationName: 'estadia_huesped',
    }),
    adicionales: many(adicional, {
        relationName: 'estadia_adicionales',
    }),
}))

export const clienteReservanteRelations = relations(clienteReservante, ({ many }) => ({
    reservas: many(reserva, {
        relationName: 'clienteReservante_reservas',
    }),
}))

export const huespedRelations = relations(huesped, ({ one, many }) => ({
    habitacion: one(habitacion, {
        fields: [huesped.habitacionId],
        references: [habitacion.id],
        relationName: 'huesped_habitacion',
    }),
    tipoDocumento: one(tipoDocumento, {
        fields: [huesped.tipoDocumentoId],
        references: [tipoDocumento.id],
        relationName: 'huesped_tipoDocumento',
    }),
    estadias: one(estadia, {
        fields: [huesped.estadiaId],
        references: [estadia.id],
        relationName: 'estadia_huesped',
    }),
}))

export const tipoDocumentoRelation = relations(tipoDocumento, ({ many }) => ({
    huespedes: many(huesped, {
        relationName: 'huesped_tipoDocumento',
    }),
}))

export const adicionalesRelations = relations(adicional, ({ one, many }) => ({
    habitacion: one(habitacion, {
        fields: [adicional.habitacionId],
        references: [habitacion.id],
        relationName: 'adicional_habitacion',
    }),
    producto: one(producto, {
        fields: [adicional.productoId],
        references: [producto.id],
        relationName: 'adicional_producto',
    }),
    venta: one(venta, {
        fields: [adicional.ventaId],
        references: [venta.id],
        relationName: 'adicional_venta',
    }),
    estadia: one(estadia, {
        fields: [adicional.estadiaId],
        references: [estadia.id],
        relationName: 'estadia_adicionales',
    }),

    // adicionales: many(adicional, {
    //     relationName: 'adicional_habitacion',
    // }),
}));

export const categoriaProductoRelations = relations(categoriaProducto, ({ one, many }) => ({
    productos: many(producto, {
        relationName: 'producto_categoria',
    }),
}));

export const lugarVentaRelations = relations(lugarVenta, ({ one, many }) => ({
    productos: many(producto, {
        relationName: 'producto_lugarVenta',
    }),
}))

export const productosRelation = relations(producto, ({ one, many }) => ({
    categoria: one(categoriaProducto, {
        fields: [producto.categoriaId],
        references: [categoriaProducto.id],
        relationName: 'producto_categoria',
    }),
    lugarVenta: one(lugarVenta, {
        fields: [producto.lugarVentaId],
        references: [lugarVenta.id],
        relationName: 'producto_lugarVenta',
    }),
    productoVenta: many(productoVenta, {
        relationName: 'productoVenta_producto',
    }),
    adicional: many(adicional, {
        relationName: 'adicional_producto',
    }),
    kardex: many(kardex, {
        relationName: 'kardex_producto',
    }),
}))

export const ingresosRelation = relations(ingreso, ({ one }) => ({
    tipoPago: one(tipoPago, {
        fields: [ingreso.tipoPagoId],
        references: [tipoPago.id],
        relationName: 'ingreso_tipoPago',
    }),
    createdByUser: one(users, {
        fields: [ingreso.createdByUserId],
        references: [users.id],
        relationName: 'ingreso_createdByUser',
    }),
    adelantoHabitacion: one(adelantoHabitacion, {
        fields: [ingreso.id],
        references: [adelantoHabitacion.id],
        relationName: 'ingreso_adelantoHabitacion',
    }),
    caja: one(caja, {
        fields: [ingreso.cajaId],
        references: [caja.id],
        relationName: 'ingreso_caja',
    }),
    comprobantePago: one(comprobantePago, {
        fields: [ingreso.comprobantePagoId],
        references: [comprobantePago.id],
        relationName: 'ingreso_comprobantePago',
    }),
    // venta: one(venta, {
    //     fields: [ingreso.id],
    //     references: [venta.id],
    //     relationName: 'ingreso_venta',
    // }),
}));

export const egresosRelation = relations(egreso, ({ one }) => ({
    createdByUser: one(users, {
        fields: [egreso.createdByUserId],
        references: [users.id],
        relationName: 'egreso_createdByUser',
    })
}))

export const ventaRelation = relations(venta, ({ one, many }) => ({
    lugarVenta: one(lugarVenta, {
        fields: [venta.lugarVentaId],
        references: [lugarVenta.id],
        relationName: 'venta_lugarVenta',
    }),
    comprobantePago: one(comprobantePago, {
        fields: [venta.comprobantePagoId],
        references: [comprobantePago.id],
        relationName: 'venta_comprobantePago',
    }),
    productoVenta: many(productoVenta, {
        relationName: 'productoVenta_venta',
    }),
    adicional: many(adicional, {
        relationName: 'adicional_venta',
    }),
    tipoDePago: one(tipoPago, {
        fields: [venta.tipoDePagoId],
        references: [tipoPago.id],
        relationName: 'venta_tipoPago',
    }),
    user: one(users, {
        fields: [venta.createdByUserId],
        references: [users.id],
        relationName: 'venta_createdByUser',
    })
}))

export const productoVentaRelation = relations(productoVenta, ({ one, many }) => ({
    venta: one(venta, {
        fields: [productoVenta.ventaId],
        references: [venta.id],
        relationName: 'productoVenta_venta',
    }),
    producto: one(producto, {
        fields: [productoVenta.productoId],
        references: [producto.id],
        relationName: 'productoVenta_producto',
    }),

}))

export const tipoComprobantePagoRelation = relations(tipoComprobantePago, ({ many }) => ({
    comprobantePago: many(comprobantePago, {
        relationName: 'comprobantePago_tipoComprobantePago',
    }),
    notasElectronicas: many(notaElectronica, {
        relationName: 'notaElectronica_tipoComprobantePago',
    }),
    guiasRemision: many(guiaRemision, {
        relationName: 'guiaRemision_tipoComprobantePago',
    }),
    compras: many(compras, {
        relationName: 'compras_tipoComprobantePago',
    }),
    /* adelantoHabitacion: many(adelantoHabitacion, {
    relationName: 'adelantoHabitacion_comprobantePago',

    }),
    venta: many(venta, {
        relationName: 'venta_comprobantePago',
    }),
    habitacionAlquiler: many(habitacionAlquiler, {
        relationName: 'habitacionAlquiler_tipoComprobantePago',
    }),
    reserva: many(reserva, {
        relationName: 'reserva_tipoComprobantePago',
    }),*/
}))

export const comprobantePagoRelation = relations(comprobantePago, ({ one, many }) => ({
    tipoComprobantePago: one(tipoComprobantePago, {
        fields: [comprobantePago.tipoComprobantePagoId],
        references: [tipoComprobantePago.id],
        relationName: 'comprobantePago_tipoComprobantePago',
    }),
    venta: one(venta, {
        fields: [comprobantePago.id],
        references: [venta.comprobantePagoId],
        relationName: 'venta_comprobantePago',
    }),
    habitacionAlquiler: one(habitacionAlquiler, {
        fields: [comprobantePago.id],
        references: [habitacionAlquiler.comprobantePagoId],
        relationName: 'habitacionAlquiler_comprobantePago',
    }),
    ingreso: one(ingreso, {
        fields: [comprobantePago.id],
        references: [ingreso.comprobantePagoId],
        relationName: 'ingreso_comprobantePago',
    }),
    notasElectronicas: many(notaElectronica, {
        relationName: 'notaElectronica_comprobanteAfectado',
    }),
    guiasRemision: many(guiaRemision, {
        relationName: 'guiaRemision_comprobantePago',
    }),
}))

export const notaElectronicaRelation = relations(notaElectronica, ({ one }) => ({
    comprobanteAfectado: one(comprobantePago, {
        fields: [notaElectronica.comprobanteAfectadoId],
        references: [comprobantePago.id],
        relationName: 'notaElectronica_comprobanteAfectado',
    }),
    tipoComprobantePago: one(tipoComprobantePago, {
        fields: [notaElectronica.tipoComprobantePagoId],
        references: [tipoComprobantePago.id],
        relationName: 'notaElectronica_tipoComprobantePago',
    }),
    clienteTipoDocumento: one(tipoDocumento, {
        fields: [notaElectronica.clienteTipoDocumentoId],
        references: [tipoDocumento.id],
        relationName: 'notaElectronica_tipoDocumento',
    }),
    createdByUser: one(users, {
        fields: [notaElectronica.createdByUserId],
        references: [users.id],
        relationName: 'notaElectronica_createdByUser',
    }),
}))

export const guiaRemisionRelation = relations(guiaRemision, ({ one }) => ({
    comprobantePago: one(comprobantePago, {
        fields: [guiaRemision.comprobantePagoId],
        references: [comprobantePago.id],
        relationName: 'guiaRemision_comprobantePago',
    }),
    tipoComprobantePago: one(tipoComprobantePago, {
        fields: [guiaRemision.tipoComprobantePagoId],
        references: [tipoComprobantePago.id],
        relationName: 'guiaRemision_tipoComprobantePago',
    }),
    destinatarioTipoDocumento: one(tipoDocumento, {
        fields: [guiaRemision.destinatarioTipoDocumentoId],
        references: [tipoDocumento.id],
        relationName: 'guiaRemision_tipoDocumento',
    }),
    createdByUser: one(users, {
        fields: [guiaRemision.createdByUserId],
        references: [users.id],
        relationName: 'guiaRemision_createdByUser',
    }),
}))


export const tipoPagoRelation = relations(tipoPago, ({ one, many }) => ({
    ingresos: many(ingreso, {
        relationName: 'ingreso_tipoPago',
    }),
    venta: one(venta, {
        fields: [tipoPago.id],
        references: [venta.tipoDePagoId],
        relationName: 'venta_tipoPago',
    }),
    alquileres: many(habitacionAlquiler, {
        relationName: 'habitacionAlquiler_tipoPago',
    }),
}));

export const adelantoHabitacionRelation = relations(adelantoHabitacion, ({ one, many }) => ({
    habitacion: one(habitacion, {
        fields: [adelantoHabitacion.roomId],
        references: [habitacion.id],
        relationName: 'adelantoHabitacion_habitacion',
    }),
    comprobantePago: one(comprobantePago, {
        fields: [adelantoHabitacion.comprobantePagoId],
        references: [comprobantePago.id],
        relationName: 'adelantoHabitacion_comprobantePago',
    }),
}));

export const cajaRelation = relations(caja, ({ one, many }) => ({
    usuario: one(users, {
        fields: [caja.userId],
        references: [users.id],
        relationName: 'caja_usuario',
    }),
    // ingresos: many(ingreso, {
    //     relationName: 'ingreso_caja',
    // }),
    // egresos: many(egreso, {
    //     relationName: 'egreso_caja',
    // }),
    // ventas: many(venta, {
    //     relationName: 'venta_caja',
    // }),
    alquileres: many(habitacionAlquiler, {
        relationName: 'habitacionAlquiler_caja',
    }),
}))


export const habitacionAlquilerRelation = relations(habitacionAlquiler, ({ one }) => ({
    caja: one(caja, {
        fields: [habitacionAlquiler.cajaId],
        references: [caja.id],
        relationName: 'habitacionAlquiler_caja',
    }),
    tipoPago: one(tipoPago, {
        fields: [habitacionAlquiler.tipoPagoId],
        references: [tipoPago.id],
        relationName: 'habitacionAlquiler_tipoPago',
    }),
    comprobantePago: one(comprobantePago, {
        fields: [habitacionAlquiler.comprobantePagoId],
        references: [comprobantePago.id],
        relationName: 'habitacionAlquiler_comprobantePago',
    }),
}))


export const comprasRelation = relations(compras, ({ one }) => ({
    caja: one(caja, {
        fields: [compras.cajaId],
        references: [caja.id],
        relationName: 'compras_caja',
    }),
    usuario: one(users, {
        fields: [compras.userId],
        references: [users.id],
        relationName: 'compras_usuario',
    }),
    proveedor: one(proveedores, {
        fields: [compras.proveedor],
        references: [proveedores.id],
        relationName: 'compras_proveedor',
    }),
    tipoComprobantePago: one(tipoComprobantePago, {
        fields: [compras.tipoComprobantePagoId],
        references: [tipoComprobantePago.id],
        relationName: 'compras_tipoComprobantePago',
    }),
}))


export const kardexrelation = relations(kardex, ({ one }) => ({
    producto: one(producto, {
        fields: [kardex.productId],
        references: [producto.id],
        relationName: 'kardex_producto',
    }),
}))

export const recojoRelation = relations(recojo, ({ one }) => ({
    reserva: one(reserva, {
        fields: [recojo.reservaId],
        references: [reserva.id],
        relationName: 'recojo_reserva',
    }),
    habitacion: one(habitacion, {
        fields: [recojo.roomId],
        references: [habitacion.id],
        relationName: 'recojo_habitacion',
    }),
    tipoPagoRecojo: one(tipoPago, {
        fields: [recojo.tipoPagoRecojoId],
        references: [tipoPago.id],
        relationName: 'recojo_tipoPago',
    }),
}));


// Dirección fiscal en empresa: Solo tiene direccion y ciudad. Para envío real a SUNAT (producción), Company->Address requiere ubigueo (6 dígitos), departamento, provincia y distrito (y codLocal, por defecto 0000).
// Código SUNAT en tipo_documento: Solo guarda id y nombre. Necesitaremos mapear el nombre (ej. DNI → 1, RUC → 6, PASAPORTE → 7, CE → 4) al Catálogo 06 (o añadir una columna codigo_sunat).
// Formato de pais.id: Para los atributos 4000 y 4001 en 0202, SUNAT exige código ISO 3166-1 alpha-2 de 2 letras (US, ES, CL, etc.). Si pais.id ya guarda ese código ISO-2 se usa directo; si guarda otro formato, habrá que mapearlo. Además, si un turista tiene pasaporte de un país (4000) y reside en otro (4001), conviene permitir sobreescribir paisResidencia en el request si difiere de huesped.pais.
// Tipo de documento del comprobante en tipoComprobantePago: Tiene series (B001, F001, T001), correlative y nombre_sunat, pero conviene asegurarse de mapear a tipoDoc (01 Factura / 03 Boleta) y rechazar ticket (T001) para envío a SUNAT.
// Persistencia de respuesta SUNAT en comprobantePago: Actualmente no tiene columnas para guardar hash, xml, cdr, sunat_code, estado_sunat, tipo_operacion ni moneda (en caso luego quieras almacenar el resultado del envío).


