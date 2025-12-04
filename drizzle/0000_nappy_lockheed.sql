CREATE TYPE "public"."estado_estadia" AS ENUM('definida', 'indefinida');--> statement-breakpoint
CREATE TYPE "public"."estado" AS ENUM('ocupado', 'libre', 'mantenimiento', 'reservado', 'limpieza');--> statement-breakpoint
CREATE TYPE "public"."estado_pago_estadia" AS ENUM('pagado', 'pendiente');--> statement-breakpoint
CREATE TYPE "public"."estado_reserva" AS ENUM('no-confirmado', 'confirmado', 'confirmado-recojo', 'cancelado');--> statement-breakpoint
CREATE TYPE "public"."roles" AS ENUM('saler', 'admin', 'superadmin', 'recepcionista');--> statement-breakpoint
CREATE TYPE "public"."tipo_huesped" AS ENUM('natural', 'empresa');--> statement-breakpoint
CREATE TYPE "public"."tipo_pago" AS ENUM('efectivo', 'tarjeta', 'deposito', 'credito');--> statement-breakpoint
CREATE TABLE "adicional" (
	"id" text PRIMARY KEY NOT NULL,
	"observacion" text NOT NULL,
	"cantidad" integer NOT NULL,
	"precio" real NOT NULL,
	"habitacionId" text NOT NULL,
	"productoId" text
);
--> statement-breakpoint
CREATE TABLE "agencias" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"color" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "categoria_producto" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"imagen" text,
	"estado" boolean DEFAULT true
);
--> statement-breakpoint
CREATE TABLE "cliente_reservante" (
	"id" text PRIMARY KEY NOT NULL,
	"tipo_huesped" "tipo_huesped" DEFAULT 'natural',
	"numeroDocumento" text NOT NULL,
	"nombreCompleto" text NOT NULL,
	"telefono" text NOT NULL,
	"direccion" text NOT NULL,
	"email" text NOT NULL,
	"pais" text NOT NULL,
	"observation" text,
	"agenciaViaje" text,
	"adicional" real DEFAULT 0,
	"tipoDocumento" text NOT NULL,
	"habitacion" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "estadia" (
	"id" text PRIMARY KEY NOT NULL,
	"fechaEntrada" date NOT NULL,
	"fechaSalida" date NOT NULL,
	"horaEntrada" time NOT NULL,
	"horaSalida" time NOT NULL,
	"estado" "estado_pago_estadia" NOT NULL,
	"estadia" "estado_estadia" DEFAULT 'definida',
	"observation" text,
	"pago" real NOT NULL,
	"checkOut" boolean DEFAULT false,
	"huespedId" text NOT NULL,
	"habitacionId" text NOT NULL,
	"tipoPagoId" text NOT NULL,
	"userId" text NOT NULL,
	"clienteReservanteId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "habitacion" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"descripcion" text NOT NULL,
	"precio" real NOT NULL,
	"numero" integer NOT NULL,
	"nivel" integer DEFAULT 1 NOT NULL,
	"estado" "estado" DEFAULT 'libre',
	"is_active" boolean DEFAULT true,
	"capacidad" integer DEFAULT 1 NOT NULL,
	"imagenes" text[],
	"idTipo" text NOT NULL,
	"idNivel" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "huesped" (
	"id" text PRIMARY KEY NOT NULL,
	"tipo_huesped" "tipo_huesped" DEFAULT 'natural',
	"numeroDocumento" text NOT NULL,
	"nombreCompleto" text NOT NULL,
	"telefono" text NOT NULL,
	"direccion" text NOT NULL,
	"email" text NOT NULL,
	"pais" text NOT NULL,
	"agenciaViaje" text,
	"adicional" real DEFAULT 0,
	"observation" text,
	"tipoDocumento" text NOT NULL,
	"habitacion" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "nivel_hotel" (
	"id" text PRIMARY KEY NOT NULL,
	"nivel" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "producto" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"precio" real NOT NULL,
	"stock" integer,
	"estado" boolean DEFAULT true,
	"categoriaId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reserva" (
	"id" text PRIMARY KEY NOT NULL,
	"checkIn" boolean DEFAULT false,
	"fechaEntrada" date NOT NULL,
	"fechaSalida" date NOT NULL,
	"estado" "estado_reserva" DEFAULT 'no-confirmado',
	"observacion" text,
	"adelanto" real DEFAULT 0,
	"pagado" boolean DEFAULT false,
	"pago" real NOT NULL,
	"clienteReservanteId" text NOT NULL,
	"habitacionId" text NOT NULL,
	"tipoPagoId" text NOT NULL,
	"userId" text NOT NULL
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
	"precio" real NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tipo_pago" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"estado" boolean DEFAULT true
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
	"role" "roles" DEFAULT 'recepcionista'
);
--> statement-breakpoint
ALTER TABLE "adicional" ADD CONSTRAINT "adicional_habitacionId_habitacion_id_fk" FOREIGN KEY ("habitacionId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adicional" ADD CONSTRAINT "adicional_productoId_producto_id_fk" FOREIGN KEY ("productoId") REFERENCES "public"."producto"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cliente_reservante" ADD CONSTRAINT "cliente_reservante_tipoDocumento_tipo_documento_id_fk" FOREIGN KEY ("tipoDocumento") REFERENCES "public"."tipo_documento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cliente_reservante" ADD CONSTRAINT "cliente_reservante_habitacion_habitacion_id_fk" FOREIGN KEY ("habitacion") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_huespedId_huesped_id_fk" FOREIGN KEY ("huespedId") REFERENCES "public"."huesped"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_habitacionId_habitacion_id_fk" FOREIGN KEY ("habitacionId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_tipoPagoId_tipo_pago_id_fk" FOREIGN KEY ("tipoPagoId") REFERENCES "public"."tipo_pago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_clienteReservanteId_cliente_reservante_id_fk" FOREIGN KEY ("clienteReservanteId") REFERENCES "public"."cliente_reservante"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitacion" ADD CONSTRAINT "habitacion_idTipo_tipo_habitacion_id_fk" FOREIGN KEY ("idTipo") REFERENCES "public"."tipo_habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitacion" ADD CONSTRAINT "habitacion_idNivel_nivel_hotel_id_fk" FOREIGN KEY ("idNivel") REFERENCES "public"."nivel_hotel"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "huesped" ADD CONSTRAINT "huesped_tipoDocumento_tipo_documento_id_fk" FOREIGN KEY ("tipoDocumento") REFERENCES "public"."tipo_documento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "huesped" ADD CONSTRAINT "huesped_habitacion_habitacion_id_fk" FOREIGN KEY ("habitacion") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "producto" ADD CONSTRAINT "producto_categoriaId_categoria_producto_id_fk" FOREIGN KEY ("categoriaId") REFERENCES "public"."categoria_producto"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reserva" ADD CONSTRAINT "reserva_clienteReservanteId_cliente_reservante_id_fk" FOREIGN KEY ("clienteReservanteId") REFERENCES "public"."cliente_reservante"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reserva" ADD CONSTRAINT "reserva_habitacionId_habitacion_id_fk" FOREIGN KEY ("habitacionId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reserva" ADD CONSTRAINT "reserva_tipoPagoId_tipo_pago_id_fk" FOREIGN KEY ("tipoPagoId") REFERENCES "public"."tipo_pago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reserva" ADD CONSTRAINT "reserva_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;