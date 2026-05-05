CREATE TYPE "public"."estado_compra" AS ENUM('pagado', 'pendiente');--> statement-breakpoint
CREATE TYPE "public"."estado_estadia" AS ENUM('normal', 'transferencia', 'cancelada');--> statement-breakpoint
CREATE TYPE "public"."estado" AS ENUM('ocupado', 'libre', 'mantenimiento', 'reservado', 'limpieza');--> statement-breakpoint
CREATE TYPE "public"."estado_pago_estadia" AS ENUM('pagado', 'pendiente');--> statement-breakpoint
CREATE TYPE "public"."estado_reserva" AS ENUM('no-confirmado', 'confirmado', 'confirmado-recojo', 'cancelado', 'tomado');--> statement-breakpoint
CREATE TYPE "public"."roles" AS ENUM('saler', 'admin', 'superadmin', 'recepcionista', 'encargado');--> statement-breakpoint
CREATE TYPE "public"."estado_caja" AS ENUM('abierto', 'cerrado');--> statement-breakpoint
CREATE TYPE "public"."estado_egreso" AS ENUM('activo', 'anulado');--> statement-breakpoint
CREATE TYPE "public"."estado_ingreso" AS ENUM('activo', 'anulado');--> statement-breakpoint
CREATE TYPE "public"."lugar_venta" AS ENUM('botica', 'restaurante', 'bar', 'lavanderia', 'market');--> statement-breakpoint
CREATE TYPE "public"."motivo_egreso" AS ENUM('compras', 'servicios', 'remuneracion', 'administrativo', 'caja-fuerte');--> statement-breakpoint
CREATE TYPE "public"."typeTransaction" AS ENUM('IN', 'OUT');--> statement-breakpoint
CREATE TYPE "public"."tipo_comprobante_pago" AS ENUM('ticket', 'boleta', 'factura', 'recivo-honorario');--> statement-breakpoint
CREATE TYPE "public"."tipo_huesped" AS ENUM('natural', 'empresa');--> statement-breakpoint
CREATE TYPE "public"."tipo_pago" AS ENUM('efectivo', 'tarjeta', 'deposito', 'credito');--> statement-breakpoint
CREATE TABLE "adelantoHabitacion" (
	"id" text PRIMARY KEY NOT NULL,
	"monto" real NOT NULL,
	"descripcion" text NOT NULL,
	"activo" boolean DEFAULT true,
	"reservaId" text,
	"createdAt" timestamp with time zone DEFAULT now(),
	"cajaId" text NOT NULL,
	"roomId" text NOT NULL,
	"createdByUserId" text,
	"tipoPagoId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "adicional" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"observacion" text NOT NULL,
	"cantidad" integer NOT NULL,
	"precio" real NOT NULL,
	"isActive" boolean DEFAULT true,
	"isPaid" boolean DEFAULT false,
	"total" real,
	"habitacionId" text NOT NULL,
	"productoId" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"createdByUserId" text,
	"habitacionAlquilerId" text,
	"ventaId" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "agencias" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"ruc" text,
	"color" text NOT NULL,
	CONSTRAINT "agencias_ruc_unique" UNIQUE("ruc")
);
--> statement-breakpoint
CREATE TABLE "amenities" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"imagen" text,
	CONSTRAINT "amenities_nombre_unique" UNIQUE("nombre")
);
--> statement-breakpoint
CREATE TABLE "amenities_habitacion" (
	"id" text PRIMARY KEY NOT NULL,
	"habitacionId" text NOT NULL,
	"amenitiesId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "caja" (
	"id" text PRIMARY KEY NOT NULL,
	"fecha_apertura" timestamp with time zone DEFAULT now(),
	"fecha_cierre" timestamp with time zone,
	"monto_apertura" real NOT NULL,
	"monto_cierre" real,
	"estado" "estado_caja" DEFAULT 'cerrado',
	"userId" text NOT NULL,
	"fecha_creada" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "categoria_producto" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"activo" boolean DEFAULT true,
	CONSTRAINT "categoria_producto_nombre_unique" UNIQUE("nombre")
);
--> statement-breakpoint
CREATE TABLE "cliente_reservante" (
	"id" text PRIMARY KEY NOT NULL,
	"tipo_huesped" "tipo_huesped" DEFAULT 'natural',
	"numeroDocumento" text NOT NULL,
	"nombreCompleto" text NOT NULL,
	"telefono" text NOT NULL,
	"direccion" text,
	"email" text,
	"agenciaViaje" text,
	"habitualidad" integer DEFAULT 0,
	"observation" text,
	"tipoDocumento" text NOT NULL,
	CONSTRAINT "cliente_reservante_numeroDocumento_unique" UNIQUE("numeroDocumento"),
	CONSTRAINT "cliente_reservante_telefono_unique" UNIQUE("telefono")
);
--> statement-breakpoint
CREATE TABLE "compras" (
	"id" text PRIMARY KEY NOT NULL,
	"monto" real NOT NULL,
	"numeroComprobante" text NOT NULL,
	"isACredito" boolean DEFAULT false,
	"numeroDiasCredito" integer,
	"fechaComprobante" timestamp with time zone,
	"userId" text NOT NULL,
	"proveedor" text NOT NULL,
	"cajaId" text NOT NULL,
	"estado" "estado_compra" DEFAULT 'pendiente',
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "comprobantePago" (
	"id" serial PRIMARY KEY NOT NULL,
	"numero" text NOT NULL,
	"monto" real NOT NULL,
	"estado" boolean DEFAULT true,
	"direccion" text,
	"telefono" text,
	"numeroDocumento" text,
	"nombre" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now(),
	"createdByUserId" text,
	"tipoDocumentoId" text,
	"tipoComprobantePagoId" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "egreso" (
	"id" text PRIMARY KEY NOT NULL,
	"motivo" "motivo_egreso" NOT NULL,
	"tipoDocumento" "tipo_comprobante_pago",
	"serie" text,
	"numero" text,
	"fecha" timestamp with time zone,
	"descripcion" text NOT NULL,
	"monto" real NOT NULL,
	"estado" "estado_egreso" DEFAULT 'activo',
	"cajaId" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"createdByUserId" text
);
--> statement-breakpoint
CREATE TABLE "empresa" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"direccion" text NOT NULL,
	"razonSocial" text NOT NULL,
	"ruc" text NOT NULL,
	"telefono" text NOT NULL,
	"email" text NOT NULL,
	"igv" real NOT NULL,
	"ciudad" text NOT NULL,
	"usuarioSol" text,
	"claveSol" text,
	"passwordCertificadoDigital" text,
	"produccion" boolean DEFAULT false,
	"color" text,
	"rubro" text,
	"logo" text,
	"isActive" boolean DEFAULT true,
	"createdAt" timestamp with time zone DEFAULT now(),
	CONSTRAINT "empresa_direccion_unique" UNIQUE("direccion")
);
--> statement-breakpoint
CREATE TABLE "estadia" (
	"id" text PRIMARY KEY NOT NULL,
	"fechaEntrada" timestamp with time zone NOT NULL,
	"fechaSalida" timestamp with time zone NOT NULL,
	"adelanto" real DEFAULT 0,
	"estado" "estado_pago_estadia" NOT NULL,
	"precioAcordado" real NOT NULL,
	"estadia" "estado_estadia" DEFAULT 'normal',
	"observation" text,
	"pago" real NOT NULL,
	"checkOut" boolean DEFAULT false,
	"huespedId" text NOT NULL,
	"habitacionId" text NOT NULL,
	"tipoPagoId" text NOT NULL,
	"createdByUserId" text,
	"modifiedByUserId" text,
	"clienteReservanteId" text,
	"comprobantePagoId" integer
);
--> statement-breakpoint
CREATE TABLE "habitacion" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text,
	"descripcion" text,
	"precio" real NOT NULL,
	"numero" integer NOT NULL,
	"nivel" integer DEFAULT 1 NOT NULL,
	"estado" "estado" DEFAULT 'libre',
	"is_active" boolean DEFAULT true,
	"capacidad" integer DEFAULT 1 NOT NULL,
	"imagenes" text[],
	"idTipo" text NOT NULL,
	CONSTRAINT "habitacion_numero_unique" UNIQUE("numero")
);
--> statement-breakpoint
CREATE TABLE "habitacionAlquiler" (
	"id" text PRIMARY KEY NOT NULL,
	"total" real NOT NULL,
	"recivio" real NOT NULL,
	"descuento" real NOT NULL,
	"comprobantePagoId" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now(),
	"habitacionId" text NOT NULL,
	"tipoPagoId" text NOT NULL,
	"cajaId" text NOT NULL,
	"createdByUserId" text
);
--> statement-breakpoint
CREATE TABLE "huesped" (
	"id" text PRIMARY KEY NOT NULL,
	"tipo_huesped" "tipo_huesped" DEFAULT 'natural',
	"numeroDocumento" text NOT NULL,
	"nombreCompleto" text NOT NULL,
	"telefono" text,
	"direccion" text NOT NULL,
	"email" text,
	"saldo" real DEFAULT 0,
	"agenciaViaje" text,
	"adicional" real DEFAULT 0,
	"observation" text,
	"pais" text NOT NULL,
	"tipoDocumento" text NOT NULL,
	"habitacion" text NOT NULL,
	CONSTRAINT "huesped_numeroDocumento_unique" UNIQUE("numeroDocumento"),
	CONSTRAINT "huesped_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "ingreso" (
	"id" text PRIMARY KEY NOT NULL,
	"monto" real NOT NULL,
	"descripcion" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"estado" "estado_ingreso" DEFAULT 'activo',
	"otros" boolean DEFAULT false,
	"cajaId" text NOT NULL,
	"createdByUserId" text,
	"tipoPagoId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kardex" (
	"id" text PRIMARY KEY NOT NULL,
	"quantity" integer NOT NULL,
	"valance" integer NOT NULL,
	"precio" real NOT NULL,
	"type" "typeTransaction" NOT NULL,
	"reference" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"product_id" text
);
--> statement-breakpoint
CREATE TABLE "lugarVenta" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"activo" boolean DEFAULT true,
	CONSTRAINT "lugarVenta_nombre_unique" UNIQUE("nombre")
);
--> statement-breakpoint
CREATE TABLE "nivel_hotel" (
	"id" text PRIMARY KEY NOT NULL,
	"nivel" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pais" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "producto" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"precioVenta" real NOT NULL,
	"precioTurista" real NOT NULL,
	"precioPersonal" real NOT NULL,
	"precioCompra" real NOT NULL,
	"stock" integer NOT NULL,
	"activo" boolean DEFAULT true,
	"imagen" text,
	"lugarVentaId" text NOT NULL,
	"proveedorId" text NOT NULL,
	"categoriaId" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"createdByUserId" text,
	"modifiedByUserId" text,
	CONSTRAINT "producto_nombre_unique" UNIQUE("nombre")
);
--> statement-breakpoint
CREATE TABLE "productoCompra" (
	"id" text PRIMARY KEY NOT NULL,
	"productoId" text NOT NULL,
	"compraId" text NOT NULL,
	"cantidad" integer NOT NULL,
	"precioCompra" real NOT NULL,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "productoVenta" (
	"id" serial PRIMARY KEY NOT NULL,
	"cantidad" integer NOT NULL,
	"precio" real NOT NULL,
	"productoId" text NOT NULL,
	"ventaId" integer NOT NULL,
	"createdByUserId" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proveedores" (
	"id" text PRIMARY KEY NOT NULL,
	"numeroDocumento" text,
	"nombre" text NOT NULL,
	"direccion" text,
	"razonSocial" text,
	"telefono" text,
	"email" text,
	"activo" boolean DEFAULT true,
	"tipoDocumento" text,
	CONSTRAINT "proveedores_numeroDocumento_unique" UNIQUE("numeroDocumento")
);
--> statement-breakpoint
CREATE TABLE "recojo" (
	"id" text PRIMARY KEY NOT NULL,
	"hora" timestamp NOT NULL,
	"cliente" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"isActive" boolean DEFAULT true,
	"roomId" text NOT NULL,
	"comprobantePagoId" integer
);
--> statement-breakpoint
CREATE TABLE "reserva" (
	"id" text PRIMARY KEY NOT NULL,
	"fechaEntrada" timestamp with time zone NOT NULL,
	"fechaSalida" timestamp with time zone NOT NULL,
	"indice" real NOT NULL,
	"estado" "estado_reserva" DEFAULT 'no-confirmado',
	"observacion" text,
	"adelanto" real DEFAULT 0,
	"precioAcordado" real NOT NULL,
	"duracion" integer,
	"color" text,
	"pago" real NOT NULL,
	"precioRecojo" real DEFAULT 0,
	"precioTraslado" real DEFAULT 0,
	"horaRecojo" timestamp with time zone,
	"clienteReservanteId" text NOT NULL,
	"habitacionId" text NOT NULL,
	"tipoPagoId" text NOT NULL,
	"userId" text NOT NULL,
	"comprobantePagoId" integer
);
--> statement-breakpoint
CREATE TABLE "tipoComprobantePago" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"estado" boolean DEFAULT true,
	"series" text NOT NULL,
	"numero" text NOT NULL,
	"nombre_sunat" text,
	"correlative" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tipo_documento" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tipo_habitacion" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"imagen" text,
	CONSTRAINT "tipo_habitacion_nombre_unique" UNIQUE("nombre")
);
--> statement-breakpoint
CREATE TABLE "tipoPago" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"estado" boolean DEFAULT true
);
--> statement-breakpoint
CREATE TABLE "twoFactorToken" (
	"id" text NOT NULL,
	"token" text NOT NULL,
	"expires" timestamp NOT NULL,
	"email" text NOT NULL,
	"userId" text,
	CONSTRAINT "twoFactorToken_id_token_pk" PRIMARY KEY("id","token")
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"lastname" text NOT NULL,
	"username" text NOT NULL,
	"email" text NOT NULL,
	"password" text NOT NULL,
	"image" text,
	"is_active" boolean DEFAULT true,
	"role" "roles" DEFAULT 'recepcionista',
	CONSTRAINT "user_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "venta" (
	"id" serial PRIMARY KEY NOT NULL,
	"cliente" text,
	"numeroDocumento" text,
	"direccion" text,
	"isTemporal" boolean DEFAULT false,
	"cajaId" text NOT NULL,
	"tipoDocumento" text,
	"tipoDePago" text NOT NULL,
	"lugarVentaId" text NOT NULL,
	"comprobantePagoId" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now(),
	"createdByUserId" text
);
--> statement-breakpoint
ALTER TABLE "adelantoHabitacion" ADD CONSTRAINT "adelantoHabitacion_reservaId_reserva_id_fk" FOREIGN KEY ("reservaId") REFERENCES "public"."reserva"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adelantoHabitacion" ADD CONSTRAINT "adelantoHabitacion_cajaId_caja_id_fk" FOREIGN KEY ("cajaId") REFERENCES "public"."caja"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adelantoHabitacion" ADD CONSTRAINT "adelantoHabitacion_roomId_habitacion_id_fk" FOREIGN KEY ("roomId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adelantoHabitacion" ADD CONSTRAINT "adelantoHabitacion_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adelantoHabitacion" ADD CONSTRAINT "adelantoHabitacion_tipoPagoId_tipoPago_id_fk" FOREIGN KEY ("tipoPagoId") REFERENCES "public"."tipoPago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adicional" ADD CONSTRAINT "adicional_habitacionId_habitacion_id_fk" FOREIGN KEY ("habitacionId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adicional" ADD CONSTRAINT "adicional_productoId_producto_id_fk" FOREIGN KEY ("productoId") REFERENCES "public"."producto"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adicional" ADD CONSTRAINT "adicional_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adicional" ADD CONSTRAINT "adicional_habitacionAlquilerId_habitacionAlquiler_id_fk" FOREIGN KEY ("habitacionAlquilerId") REFERENCES "public"."habitacionAlquiler"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adicional" ADD CONSTRAINT "adicional_ventaId_venta_id_fk" FOREIGN KEY ("ventaId") REFERENCES "public"."venta"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "amenities_habitacion" ADD CONSTRAINT "amenities_habitacion_habitacionId_habitacion_id_fk" FOREIGN KEY ("habitacionId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "amenities_habitacion" ADD CONSTRAINT "amenities_habitacion_amenitiesId_amenities_id_fk" FOREIGN KEY ("amenitiesId") REFERENCES "public"."amenities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "caja" ADD CONSTRAINT "caja_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cliente_reservante" ADD CONSTRAINT "cliente_reservante_tipoDocumento_tipo_documento_id_fk" FOREIGN KEY ("tipoDocumento") REFERENCES "public"."tipo_documento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compras" ADD CONSTRAINT "compras_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compras" ADD CONSTRAINT "compras_proveedor_proveedores_id_fk" FOREIGN KEY ("proveedor") REFERENCES "public"."proveedores"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compras" ADD CONSTRAINT "compras_cajaId_caja_id_fk" FOREIGN KEY ("cajaId") REFERENCES "public"."caja"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD CONSTRAINT "comprobantePago_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD CONSTRAINT "comprobantePago_tipoDocumentoId_tipo_documento_id_fk" FOREIGN KEY ("tipoDocumentoId") REFERENCES "public"."tipo_documento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD CONSTRAINT "comprobantePago_tipoComprobantePagoId_tipoComprobantePago_id_fk" FOREIGN KEY ("tipoComprobantePagoId") REFERENCES "public"."tipoComprobantePago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "egreso" ADD CONSTRAINT "egreso_cajaId_caja_id_fk" FOREIGN KEY ("cajaId") REFERENCES "public"."caja"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "egreso" ADD CONSTRAINT "egreso_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_huespedId_huesped_id_fk" FOREIGN KEY ("huespedId") REFERENCES "public"."huesped"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_habitacionId_habitacion_id_fk" FOREIGN KEY ("habitacionId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_tipoPagoId_tipoPago_id_fk" FOREIGN KEY ("tipoPagoId") REFERENCES "public"."tipoPago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_modifiedByUserId_user_id_fk" FOREIGN KEY ("modifiedByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_clienteReservanteId_cliente_reservante_id_fk" FOREIGN KEY ("clienteReservanteId") REFERENCES "public"."cliente_reservante"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_comprobantePagoId_comprobantePago_id_fk" FOREIGN KEY ("comprobantePagoId") REFERENCES "public"."comprobantePago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitacion" ADD CONSTRAINT "habitacion_idTipo_tipo_habitacion_id_fk" FOREIGN KEY ("idTipo") REFERENCES "public"."tipo_habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitacionAlquiler" ADD CONSTRAINT "habitacionAlquiler_comprobantePagoId_comprobantePago_id_fk" FOREIGN KEY ("comprobantePagoId") REFERENCES "public"."comprobantePago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitacionAlquiler" ADD CONSTRAINT "habitacionAlquiler_habitacionId_habitacion_id_fk" FOREIGN KEY ("habitacionId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitacionAlquiler" ADD CONSTRAINT "habitacionAlquiler_tipoPagoId_tipoPago_id_fk" FOREIGN KEY ("tipoPagoId") REFERENCES "public"."tipoPago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitacionAlquiler" ADD CONSTRAINT "habitacionAlquiler_cajaId_caja_id_fk" FOREIGN KEY ("cajaId") REFERENCES "public"."caja"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitacionAlquiler" ADD CONSTRAINT "habitacionAlquiler_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "huesped" ADD CONSTRAINT "huesped_pais_pais_id_fk" FOREIGN KEY ("pais") REFERENCES "public"."pais"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "huesped" ADD CONSTRAINT "huesped_tipoDocumento_tipo_documento_id_fk" FOREIGN KEY ("tipoDocumento") REFERENCES "public"."tipo_documento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "huesped" ADD CONSTRAINT "huesped_habitacion_habitacion_id_fk" FOREIGN KEY ("habitacion") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingreso" ADD CONSTRAINT "ingreso_cajaId_caja_id_fk" FOREIGN KEY ("cajaId") REFERENCES "public"."caja"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingreso" ADD CONSTRAINT "ingreso_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingreso" ADD CONSTRAINT "ingreso_tipoPagoId_tipoPago_id_fk" FOREIGN KEY ("tipoPagoId") REFERENCES "public"."tipoPago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kardex" ADD CONSTRAINT "kardex_product_id_producto_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."producto"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "producto" ADD CONSTRAINT "producto_lugarVentaId_lugarVenta_id_fk" FOREIGN KEY ("lugarVentaId") REFERENCES "public"."lugarVenta"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "producto" ADD CONSTRAINT "producto_proveedorId_proveedores_id_fk" FOREIGN KEY ("proveedorId") REFERENCES "public"."proveedores"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "producto" ADD CONSTRAINT "producto_categoriaId_categoria_producto_id_fk" FOREIGN KEY ("categoriaId") REFERENCES "public"."categoria_producto"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "producto" ADD CONSTRAINT "producto_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "producto" ADD CONSTRAINT "producto_modifiedByUserId_user_id_fk" FOREIGN KEY ("modifiedByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productoCompra" ADD CONSTRAINT "productoCompra_productoId_producto_id_fk" FOREIGN KEY ("productoId") REFERENCES "public"."producto"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productoCompra" ADD CONSTRAINT "productoCompra_compraId_compras_id_fk" FOREIGN KEY ("compraId") REFERENCES "public"."compras"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productoVenta" ADD CONSTRAINT "productoVenta_productoId_producto_id_fk" FOREIGN KEY ("productoId") REFERENCES "public"."producto"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productoVenta" ADD CONSTRAINT "productoVenta_ventaId_venta_id_fk" FOREIGN KEY ("ventaId") REFERENCES "public"."venta"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productoVenta" ADD CONSTRAINT "productoVenta_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proveedores" ADD CONSTRAINT "proveedores_tipoDocumento_tipo_documento_id_fk" FOREIGN KEY ("tipoDocumento") REFERENCES "public"."tipo_documento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recojo" ADD CONSTRAINT "recojo_roomId_habitacion_id_fk" FOREIGN KEY ("roomId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recojo" ADD CONSTRAINT "recojo_comprobantePagoId_comprobantePago_id_fk" FOREIGN KEY ("comprobantePagoId") REFERENCES "public"."comprobantePago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reserva" ADD CONSTRAINT "reserva_clienteReservanteId_cliente_reservante_id_fk" FOREIGN KEY ("clienteReservanteId") REFERENCES "public"."cliente_reservante"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reserva" ADD CONSTRAINT "reserva_habitacionId_habitacion_id_fk" FOREIGN KEY ("habitacionId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reserva" ADD CONSTRAINT "reserva_tipoPagoId_tipoPago_id_fk" FOREIGN KEY ("tipoPagoId") REFERENCES "public"."tipoPago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reserva" ADD CONSTRAINT "reserva_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reserva" ADD CONSTRAINT "reserva_comprobantePagoId_comprobantePago_id_fk" FOREIGN KEY ("comprobantePagoId") REFERENCES "public"."comprobantePago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "twoFactorToken" ADD CONSTRAINT "twoFactorToken_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venta" ADD CONSTRAINT "venta_cajaId_caja_id_fk" FOREIGN KEY ("cajaId") REFERENCES "public"."caja"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venta" ADD CONSTRAINT "venta_tipoDocumento_tipo_documento_id_fk" FOREIGN KEY ("tipoDocumento") REFERENCES "public"."tipo_documento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venta" ADD CONSTRAINT "venta_tipoDePago_tipoPago_id_fk" FOREIGN KEY ("tipoDePago") REFERENCES "public"."tipoPago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venta" ADD CONSTRAINT "venta_lugarVentaId_lugarVenta_id_fk" FOREIGN KEY ("lugarVentaId") REFERENCES "public"."lugarVenta"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venta" ADD CONSTRAINT "venta_comprobantePagoId_comprobantePago_id_fk" FOREIGN KEY ("comprobantePagoId") REFERENCES "public"."comprobantePago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venta" ADD CONSTRAINT "venta_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "huesped_numeroDocumento" ON "huesped" USING btree ("numeroDocumento");