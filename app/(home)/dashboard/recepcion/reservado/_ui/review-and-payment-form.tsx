"use client";

import React from "react";
import { cn, TimeInput, Select, SelectItem } from "@heroui/react";
import { Controller, useFormContext } from "react-hook-form";
import { hospedajeSchema } from "@/types/hospedaje-schema";
import { z } from "zod";
import { Reserva, TipoComprobante, TipoPago } from "@/interfaces";
import { Icon } from "@iconify/react";
import { m, AnimatePresence } from "framer-motion";

export type ReviewAndPaymentFormProps = React.HTMLAttributes<HTMLDivElement> & {
  reserva: Reserva;
  tiposPago: TipoPago[];
  tiposComprobantesPagos: TipoComprobante[];
}

type FormData = z.infer<typeof hospedajeSchema>;

const ReviewAndPaymentForm = React.forwardRef<
  HTMLDivElement,
  ReviewAndPaymentFormProps
>(({ className, reserva, tiposPago = [], tiposComprobantesPagos = [], ...props }, ref) => {
  const form = useFormContext<FormData>();

  // Watched form values for summary
  const precioHabitacion = form.watch("precioHabitacion") || reserva.precioAcordado || 0;
  const numHuespedes = form.watch("numHuespedes") || 0;
  const huespedes = form.watch("huespedes") || [];
  const adelanto = form.watch("adelanto") ?? reserva.adelanto ?? 0;
  const incluyeRuc = form.watch("incluyeRuc");
  const ruc = form.watch("ruc");
  const razonSocial = form.watch("razonSocial");
  const incluyeTraslado = form.watch("incluyeTraslado") ?? false;
  const precioTraslado = form.watch("precioTraslado") || 0;
  const tipoComprobantePagoId = form.watch("tipoComprobantePagoId");

  const selectedComprobante = tiposComprobantesPagos?.find(
    (tipo) => String(tipo.id) === String(tipoComprobantePagoId)
  );

  // Auto-seleccionar tipo de comprobante por defecto si aún no está seleccionado
  React.useEffect(() => {
    const currentVal = form.getValues("tipoComprobantePagoId");
    if (!currentVal && tiposComprobantesPagos && tiposComprobantesPagos.length > 0) {
      if (incluyeRuc) {
        const factura = tiposComprobantesPagos.find((t) =>
          t.nombre.toLowerCase().includes("factura")
        );
        if (factura) {
          form.setValue("tipoComprobantePagoId", String(factura.id), { shouldValidate: true });
          return;
        }
      }
      const boletaOTicket = tiposComprobantesPagos.find((t) =>
        !incluyeRuc
          ? t.nombre.toLowerCase().includes("boleta") || t.nombre.toLowerCase().includes("ticket")
          : true
      );
      form.setValue(
        "tipoComprobantePagoId",
        String(boletaOTicket?.id ?? tiposComprobantesPagos[0].id),
        { shouldValidate: true }
      );
    }
  }, [incluyeRuc, tiposComprobantesPagos, form]);

  const mainGuestName = huespedes[0]?.nombreCompleto || "Sin registrar";
  const totalCalculado = Number(precioHabitacion) + (incluyeTraslado ? Number(precioTraslado) : 0);
  const saldoPendiente = Math.max(0, totalCalculado - Number(adelanto));

  return (
    <div
      ref={ref}
      className={cn("w-full max-w-3xl mx-auto space-y-4 text-left py-2", className)}
      {...props}
    >
      {/* Header Section */}
      <div className="flex flex-col items-center text-center space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary dark:border-primary/30 dark:bg-primary/20">
          <Icon icon="solar:card-recive-bold-duotone" className="w-4 h-4" />
          <span>RESUMEN Y CONFIRMACIÓN DE RESERVA</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Detalles de la Reserva Previa
        </h2>
        <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-md">
          Revise la información de la estancia reservada, configure el servicio opcional de traslado y confirme el registro.
        </p>
      </div>

      {/* Summary Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Estancia */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-900/60">
          <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Icon icon="solar:bed-bold-duotone" className="w-4 h-4 text-primary" />
            <span>Estancia Reservada</span>
          </div>
          <p className="text-lg font-bold text-slate-900 dark:text-white">
            S/ {Number(precioHabitacion).toFixed(2)}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            {numHuespedes} Huésped{numHuespedes > 1 ? "es" : ""} • {mainGuestName}
          </p>
        </div>

        {/* Card 2: Facturación */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-900/60">
          <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Icon icon="solar:bill-list-bold-duotone" className="w-4 h-4 text-primary" />
            <span>Comprobante</span>
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
            {selectedComprobante
              ? `${selectedComprobante.nombre}${selectedComprobante.serie ? ` (${selectedComprobante.serie})` : ""}`
              : incluyeRuc
              ? `Factura RUC ${ruc}`
              : "Boleta de Venta"}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
            {incluyeRuc ? (razonSocial || (ruc ? `RUC ${ruc}` : "Empresa")) : "Persona Natural"}
          </p>
        </div>

        {/* Card 3: Balance / Saldo */}
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 shadow-sm backdrop-blur-xl dark:border-emerald-500/30 dark:bg-emerald-950/20">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Icon icon="solar:wallet-money-bold-duotone" className="w-4 h-4" />
            <span>Saldo por Cobrar</span>
          </div>
          <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
            S/ {saldoPendiente.toFixed(2)}
          </p>
          <p className="text-xs text-emerald-700/80 dark:text-emerald-300/80 mt-0.5">
            Adelanto previo de S/ {Number(adelanto).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Tipo de Comprobante de Pago Section */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-lg backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/80 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Icon icon="solar:bill-check-bold-duotone" className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Tipo de Comprobante de Pago
            </h3>
          </div>
          <span className="rounded-full bg-primary/10 dark:bg-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
            Emisión
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-zinc-400">
          Seleccione el tipo de comprobante que se emitirá para registrar el pago o adelanto de la estancia reservada.
        </p>

        <div>
          <Controller
            control={form.control}
            name="tipoComprobantePagoId"
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <Select
                aria-label="Tipo de Comprobante de Pago"
                label="Seleccionar Comprobante"
                placeholder="Elija el tipo de comprobante a emitir"
                selectedKeys={value ? [String(value)] : []}
                isInvalid={!!error}
                errorMessage={error?.message}
                onSelectionChange={(keys) => {
                  const selectedKey = Array.from(keys)[0];
                  onChange(selectedKey ? String(selectedKey) : "");
                }}
                variant="bordered"
                startContent={
                  <Icon icon="solar:document-text-bold-duotone" className="w-5 h-5 text-primary shrink-0" />
                }
                classNames={{
                  label: "text-xs font-semibold text-slate-700 dark:text-zinc-300",
                  trigger:
                    "bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 rounded-2xl hover:border-primary focus-within:border-primary min-h-[52px]",
                  value: "text-slate-900 dark:text-white text-sm font-semibold",
                  popoverContent:
                    "bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white shadow-xl rounded-2xl p-1.5",
                }}
              >
                {tiposComprobantesPagos.map((tipo) => (
                  <SelectItem
                    key={String(tipo.id)}
                    textValue={`${tipo.nombre} ${tipo.serie ? `(${tipo.serie})` : ""}`}
                    className="rounded-xl data-[hover=true]:bg-slate-100 dark:data-[hover=true]:bg-zinc-800 py-2"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <Icon icon="solar:bill-list-bold-duotone" className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {tipo.nombre}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-zinc-400">
                            Serie: {tipo.serie || "S/N"}{" "}
                            {tipo.correlative !== undefined
                              ? `• Correlativo: ${String(tipo.correlative).padStart(8, "0")}`
                              : ""}
                          </span>
                        </div>
                      </div>
                      {tipo.nombreSunat ? (
                        <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                          SUNAT: {tipo.nombreSunat}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400">
                          Interno
                        </span>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </Select>
            )}
          />
          {form.formState.errors.tipoComprobantePagoId && (
            <p className="text-xs text-rose-500 mt-1">
              {String(form.formState.errors.tipoComprobantePagoId.message)}
            </p>
          )}
        </div>

        {/* Selected receipt details pill */}
        {selectedComprobante && (
          <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-primary/5 border border-primary/15 text-xs text-slate-700 dark:text-zinc-300">
            <Icon icon="solar:check-circle-bold-duotone" className="w-4 h-4 text-primary shrink-0" />
            <span>
              Comprobante seleccionado: <strong className="text-primary font-bold">{selectedComprobante.nombre}</strong>
              {selectedComprobante.serie ? ` (${selectedComprobante.serie})` : ""}
              {selectedComprobante.correlative !== undefined
                ? ` — Próximo correlativo: ${String(selectedComprobante.correlative + 1).padStart(8, "0")}`
                : ""}
            </span>
          </div>
        )}
      </div>

      {/* Servicio de Traslado Section */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-lg backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/80 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Icon icon="solar:bus-bold-duotone" className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              ¿Desea agregar servicio de traslado?
            </h3>
          </div>
          <span className="rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-zinc-400">
            Opcional
          </span>
        </div>

        {/* Radio Cards for Traslado */}
        <Controller
          control={form.control}
          name="incluyeTraslado"
          render={({ field: { value, onChange } }) => (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Option 1: Sin Traslado */}
              <div
                onClick={() => onChange(false)}
                className={cn(
                  "group relative flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition-all duration-300",
                  !value
                    ? "border-primary bg-primary/5 shadow-md shadow-primary/10 dark:border-primary dark:bg-primary/10"
                    : "border-slate-200/80 bg-white/70 hover:border-slate-300 dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:hover:border-zinc-700"
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl transition-colors",
                      !value
                        ? "bg-primary text-white dark:bg-primary dark:text-slate-950"
                        : "bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400"
                    )}
                  >
                    <Icon icon="solar:close-circle-bold-duotone" className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                      Sin Traslado
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      No requiere transporte
                    </p>
                  </div>
                </div>
                <div
                  className={cn(
                    "flex h-4 w-4 items-center justify-center rounded-full border transition-all",
                    !value ? "border-primary bg-primary text-white" : "border-slate-300 dark:border-zinc-700"
                  )}
                >
                  {!value && <div className="h-1.5 w-1.5 rounded-full bg-white dark:bg-slate-950" />}
                </div>
              </div>

              {/* Option 2: Con Traslado */}
              <div
                onClick={() => onChange(true)}
                className={cn(
                  "group relative flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition-all duration-300",
                  value
                    ? "border-primary bg-primary/5 shadow-md shadow-primary/10 dark:border-primary dark:bg-primary/10"
                    : "border-slate-200/80 bg-white/70 hover:border-slate-300 dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:hover:border-zinc-700"
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl transition-colors",
                      value
                        ? "bg-primary text-white dark:bg-primary dark:text-slate-950"
                        : "bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400"
                    )}
                  >
                    <Icon icon="solar:routing-2-bold-duotone" className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                      Con Traslado
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      Recojo / Transporte especial
                    </p>
                  </div>
                </div>
                <div
                  className={cn(
                    "flex h-4 w-4 items-center justify-center rounded-full border transition-all",
                    value ? "border-primary bg-primary text-white" : "border-slate-300 dark:border-zinc-700"
                  )}
                >
                  {value && <div className="h-1.5 w-1.5 rounded-full bg-white dark:bg-slate-950" />}
                </div>
              </div>
            </div>
          )}
        />

        {/* Animated Traslado Form Fields */}
        <AnimatePresence mode="wait">
          {incluyeTraslado ? (
            <m.div
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden space-y-4 pt-2 border-t border-slate-100 dark:border-zinc-800/80"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Precio Traslado */}
                <div>
                  <label htmlFor="precioTraslado" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    Precio del Traslado (S/)
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-xs font-bold text-slate-400 dark:text-zinc-500">
                      S/
                    </span>
                    <Controller
                      control={form.control}
                      name="precioTraslado"
                      render={({ field: { value, onChange } }) => (
                        <input
                          id="precioTraslado"
                          type="number"
                          step="0.10"
                          min="0"
                          placeholder="0.00"
                          value={value || ""}
                          onChange={(e) => onChange(Number(e.target.value))}
                          className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500"
                        />
                      )}
                    />
                  </div>
                </div>

                {/* Tipo de Pago Traslado */}
                <div>
                  <label htmlFor="tipoPagoTraslado" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    Tipo de Pago del Traslado
                  </label>
                  <Controller
                    control={form.control}
                    name="tipoPagoTraslado"
                    render={({ field: { value, onChange } }) => (
                      <select
                        id="tipoPagoTraslado"
                        value={value || ""}
                        onChange={onChange}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                      >
                        <option value="">Seleccione tipo de pago</option>
                        {tiposPago.map((tipo) => (
                          <option key={tipo.id} value={tipo.id}>
                            {tipo.nombre}
                          </option>
                        ))}
                      </select>
                    )}
                  />
                </div>
              </div>

              {/* Hora Traslado */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  Hora Programada del Traslado
                </label>
                <Controller
                  control={form.control}
                  name="horaTraslado"
                  render={({ field: { value, onChange } }) => (
                    <TimeInput
                      name="horaTraslado"
                      value={value}
                      onChange={onChange}
                      variant="bordered"
                      aria-label="Hora de Traslado"
                      classNames={{
                        inputWrapper:
                          "bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 rounded-xl hover:border-primary focus-within:border-primary",
                        input: "text-slate-900 dark:text-white text-sm",
                      }}
                    />
                  )}
                />
                {form.formState.errors.horaTraslado && (
                  <p className="text-xs text-rose-500 mt-1">
                    {String(form.formState.errors.horaTraslado.message)}
                  </p>
                )}
              </div>

              {/* Observaciones Traslado */}
              <div>
                <label htmlFor="observacionesTraslado" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  Observaciones / Notas del Recojo
                </label>
                <Controller
                  control={form.control}
                  name="observacionesTraslado"
                  render={({ field: { value, onChange } }) => (
                    <textarea
                      id="observacionesTraslado"
                      rows={2}
                      value={value || ""}
                      onChange={onChange}
                      placeholder="Ej: Recojo en Aeropuerto Velasco Astete, Vuelo LA2034 a las 15:30 hrs."
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500"
                    />
                  )}
                />
              </div>
            </m.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
});

ReviewAndPaymentForm.displayName = "ReviewAndPaymentForm";

export default ReviewAndPaymentForm;

