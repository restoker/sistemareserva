"use client";

import React from "react";
import { cn, TimeInput, Select, SelectItem } from "@heroui/react";
import { Controller, useFormContext } from "react-hook-form";
import { hospedajeSchema } from "@/types/hospedaje-schema";
import { z } from "zod";
import { TipoComprobante, TipoPago } from "@/interfaces";
import { m, AnimatePresence } from "framer-motion";
import {
  CheckCircleIcon,
  ChevronDownIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { TruckIcon } from "@/components/IconRecojo";

export type ReviewAndPaymentFormProps = React.HTMLAttributes<HTMLDivElement>;
type FormData = z.infer<typeof hospedajeSchema>;

const formatCorrelative = (num: number) => String(num).padStart(8, "0"); // taste-skill-ignore
const isFaltaPagarNombre = (nombre?: string | null) =>
  nombre?.trim().toLowerCase() === "falta pagar";

const ReviewAndPaymentForm = React.forwardRef<
  HTMLDivElement,
  ReviewAndPaymentFormProps & { tiposPago: TipoPago[]; tiposComprobantesPagos: TipoComprobante[] }
>(({ className, tiposPago = [], tiposComprobantesPagos = [], ...props }, ref) => {
  const form = useFormContext<FormData>();

  const numHuespedes = form.watch("numHuespedes") || 0;
  const huespedes = form.watch("huespedes") || [];
  const adelanto = form.watch("adelanto") || 0;
  const tipoPagoId = form.watch("tipoPagoId");
  const incluyeRuc = form.watch("incluyeRuc");
  const total = form.watch("total") || 0;
  const ruc = form.watch("ruc");
  const razonSocial = form.watch("razonSocial");
  const incluyeTraslado = form.watch("incluyeTraslado") ?? false;
  const precioTraslado = form.watch("precioTraslado") || 0;
  const tipoPagoTraslado = form.watch("tipoPagoTraslado");
  const tipoComprobantePagoId = form.watch("tipoComprobantePagoId");

  const selectedTipoPago = tiposPago.find((tipo) => tipo.id === tipoPagoId);
  const isHospedajeFaltaPagar = isFaltaPagarNombre(selectedTipoPago?.nombre);

  const selectedTipoPagoTraslado = tiposPago.find((tipo) => tipo.id === tipoPagoTraslado);
  const isTrasladoPagado = Boolean(
    incluyeTraslado &&
      selectedTipoPagoTraslado &&
      !isFaltaPagarNombre(selectedTipoPagoTraslado.nombre)
  );

  const mostrarComprobante = !isHospedajeFaltaPagar || isTrasladoPagado;

  const selectedComprobante = tiposComprobantesPagos?.find(
    (tipo) => String(tipo.id) === String(tipoComprobantePagoId)
  );

  React.useEffect(() => {
    if (!mostrarComprobante) {
      if (form.getValues("tipoComprobantePagoId")) {
        form.setValue("tipoComprobantePagoId", "", { shouldValidate: true });
      }
      return;
    }

    const currentVal = form.getValues("tipoComprobantePagoId");
    if (!currentVal && tiposComprobantesPagos && tiposComprobantesPagos.length > 0) {
      if (incluyeRuc && !isHospedajeFaltaPagar) {
        const factura = tiposComprobantesPagos.find((t) =>
          t.nombre.toLowerCase().includes("factura")
        );
        if (factura) {
          form.setValue("tipoComprobantePagoId", String(factura.id), { shouldValidate: true });
          return;
        }
      }
      const boletaOTicket = tiposComprobantesPagos.find((t) =>
        !incluyeRuc || isHospedajeFaltaPagar
          ? t.nombre.toLowerCase().includes("boleta") || t.nombre.toLowerCase().includes("ticket")
          : true
      );
      form.setValue(
        "tipoComprobantePagoId",
        String(boletaOTicket?.id ?? tiposComprobantesPagos[0].id),
        { shouldValidate: true }
      );
    }
  }, [mostrarComprobante, incluyeRuc, isHospedajeFaltaPagar, tiposComprobantesPagos, form]);

  const mainGuestName = huespedes[0]?.nombreCompleto || "Sin registrar";
  const totalCalculado = Number(total) + (incluyeTraslado ? Number(precioTraslado) : 0);
  const montoTrasladoPagado = isTrasladoPagado ? Number(precioTraslado) : 0;
  const saldoPendiente = Math.max(0, totalCalculado - Number(adelanto) - montoTrasladoPagado);

  return (
    <div
      ref={ref}
      data-ui="checkin-review-form"
      className={cn(
        "w-full max-w-4xl mx-auto rounded-lg border border-zinc-200 bg-white text-zinc-950 text-left overflow-hidden",
        className
      )}
      {...props}
    >
      {/* Header */}
      <header className="border-b border-zinc-200 bg-zinc-50/70 px-5 py-4 sm:px-6">
        <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
          {mostrarComprobante ? "Resumen, comprobante y confirmación" : "Resumen y confirmación"}
        </h2>
        <p className="mt-1 text-sm text-zinc-600 leading-relaxed">
          {mostrarComprobante
            ? "Revise el balance de la estancia, seleccione el comprobante de pago y configure el traslado opcional."
            : "Revise el balance de la estancia y configure el traslado opcional. No se generará comprobante mientras el pago esté pendiente."}
        </p>
      </header>

      <div className="p-5 sm:p-6 space-y-6">
        {/* Divided Summary Strip */}
        <section
          aria-label="Resumen de la estancia"
          className="rounded-md border border-zinc-200 bg-zinc-200 grid grid-cols-1 sm:grid-cols-3 gap-px overflow-hidden"
        >
          <div className="bg-zinc-50 px-4 py-3.5 flex flex-col justify-between gap-1">
            <span className="text-xs font-medium text-zinc-600">Estancia</span>
            <p className="text-xl font-semibold text-zinc-950 tracking-tight tabular-nums">
              S/{Number(total).toFixed(2)}
            </p>
            <p className="text-xs text-zinc-600 truncate">
              {numHuespedes} {numHuespedes === 1 ? "huésped" : "huéspedes"} · {mainGuestName}
            </p>
          </div>

          <div className="bg-zinc-50 px-4 py-3.5 flex flex-col justify-between gap-1">
            <span className="text-xs font-medium text-zinc-600">Comprobante</span>
            <p className="text-base font-semibold text-zinc-950 truncate">
              {!mostrarComprobante
                ? "Sin comprobante"
                : selectedComprobante
                  ? `${selectedComprobante.nombre}${selectedComprobante.serie ? ` (${selectedComprobante.serie})` : ""}`
                  : incluyeRuc
                    ? `Factura RUC ${ruc}`
                    : "Ticket de venta"}
            </p>
            <p className="text-xs text-zinc-600 truncate">
              {!mostrarComprobante
                ? "Pago pendiente (Falta pagar)"
                : isHospedajeFaltaPagar && isTrasladoPagado
                  ? "Solo por servicio de traslado"
                  : incluyeRuc
                    ? razonSocial || (ruc ? `RUC ${ruc}` : "Empresa")
                    : "Persona natural"}
            </p>
          </div>

          <div className="bg-zinc-50 px-4 py-3.5 flex flex-col justify-between gap-1">
            <span className="text-xs font-medium text-zinc-600">Saldo por cobrar</span>
            <p
              className={cn(
                "text-xl font-semibold tracking-tight tabular-nums",
                saldoPendiente > 0 ? "text-amber-800" : "text-emerald-700"
              )}
            >
              S/{saldoPendiente.toFixed(2)}
            </p>
            <p className="text-xs text-zinc-600 tabular-nums">
              Adelanto abonado: S/{Number(adelanto).toFixed(2)}
            </p>
          </div>
        </section>

        {/* Tipo de Comprobante de Pago */}
        {mostrarComprobante ? (
          <section className="space-y-3 pt-2 border-t border-zinc-200">
            <div className="flex items-center gap-2 pt-3">
              <DocumentTextIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
              <h3 className="text-base font-semibold text-zinc-950">
                Tipo de comprobante de pago
              </h3>
            </div>
            <p className="text-xs text-zinc-600">
              {isHospedajeFaltaPagar && isTrasladoPagado
                ? "Seleccione el comprobante que se emitirá únicamente por el servicio de traslado."
                : "Seleccione el comprobante que se emitirá para registrar el pago o adelanto del alojamiento."}
            </p>

            <div>
              <Controller
                control={form.control}
                name="tipoComprobantePagoId"
                render={({ field: { value, onChange }, fieldState: { error } }) => (
                  <Select
                    aria-label="Tipo de comprobante de pago"
                    placeholder="Elija el tipo de comprobante a emitir"
                    selectedKeys={value ? [String(value)] : []}
                    isInvalid={!!error}
                    errorMessage={error?.message}
                    onSelectionChange={(keys) => {
                      const selectedKey = Array.from(keys)[0];
                      onChange(selectedKey ? String(selectedKey) : "");
                    }}
                    variant="bordered"
                    classNames={{
                      trigger:
                        "bg-white border border-zinc-300 rounded-md hover:border-zinc-400 focus-within:border-zinc-900 min-h-10 h-10 shadow-none",
                      value: "text-zinc-950 text-sm font-medium",
                      popoverContent:
                        "bg-white border border-zinc-200 text-zinc-950 rounded-lg p-1.5",
                    }}
                  >
                    {tiposComprobantesPagos.map((tipo) => (
                      <SelectItem
                        key={String(tipo.id)}
                        textValue={`${tipo.nombre} ${tipo.serie ? `(${tipo.serie})` : ""}`}
                        className="rounded-md data-[hover=true]:bg-zinc-100 py-2"
                      >
                        <div className="flex items-center justify-between gap-2 w-full">
                          <div className="flex flex-col text-left">
                            <span className="text-sm font-medium text-zinc-950">
                              {tipo.nombre}
                            </span>
                            <span className="text-xs text-zinc-600 tabular-nums">
                              Serie: {tipo.serie || "S/N"}
                              {tipo.correlative !== undefined
                                ? ` · Correlativo: ${formatCorrelative(tipo.correlative)}`
                                : ""}
                            </span>
                          </div>
                          {tipo.nombreSunat ? (
                            <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-800 border border-zinc-200 shrink-0">
                              SUNAT: {tipo.nombreSunat}
                            </span>
                          ) : (
                            <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-zinc-50 text-zinc-600 border border-zinc-200 shrink-0">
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
                <p className="text-xs text-rose-700 mt-1.5">
                  {String(form.formState.errors.tipoComprobantePagoId.message)}
                </p>
              )}
            </div>

            {selectedComprobante && (
              <div className="flex items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-700">
                <CheckCircleIcon className="size-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">
                  Comprobante seleccionado:{" "}
                  <strong className="font-semibold text-zinc-950">{selectedComprobante.nombre}</strong>
                  {selectedComprobante.serie ? ` (${selectedComprobante.serie})` : ""}
                  {selectedComprobante.correlative !== undefined
                    ? ` · Próximo correlativo: ${formatCorrelative(selectedComprobante.correlative + 1)}`
                    : ""}
                </span>
              </div>
            )}
          </section>
        ) : (
          <div className="rounded-md border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-700 leading-relaxed">
            No se generará ningún comprobante porque el tipo de pago seleccionado es{" "}
            <strong className="font-semibold text-zinc-950">Falta pagar</strong>. Si agrega un servicio de traslado con un método de pago diferente, podrá seleccionar el comprobante correspondiente.
          </div>
        )}

        {/* Servicio de Traslado */}
        <section className="space-y-4 pt-5 border-t border-zinc-200">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TruckIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
              <h3 className="text-base font-semibold text-zinc-950">
                Servicio de traslado
              </h3>
            </div>
            <span className="text-xs text-zinc-500">Opcional</span>
          </div>

          <Controller
            control={form.control}
            name="incluyeTraslado"
            render={({ field: { value, onChange } }) => (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  aria-pressed={!value}
                  onClick={() => onChange(false)}
                  className={cn(
                    "flex items-center justify-between rounded-md border p-3.5 text-left transition-colors cursor-pointer",
                    !value
                      ? "border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900"
                      : "border-zinc-200 bg-white hover:border-zinc-300"
                  )}
                >
                  <div>
                    <span className="block text-sm font-medium text-zinc-950">
                      Sin traslado
                    </span>
                    <span className="block text-xs text-zinc-600 mt-0.5">
                      No requiere transporte
                    </span>
                  </div>
                  <span
                    className={cn(
                      "size-4 rounded-full border flex items-center justify-center shrink-0",
                      !value ? "border-zinc-900 bg-zinc-900" : "border-zinc-300 bg-white"
                    )}
                    aria-hidden="true"
                  >
                    {!value && <span className="size-1.5 rounded-full bg-white" />}
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={Boolean(value)}
                  onClick={() => onChange(true)}
                  className={cn(
                    "flex items-center justify-between rounded-md border p-3.5 text-left transition-colors cursor-pointer",
                    value
                      ? "border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900"
                      : "border-zinc-200 bg-white hover:border-zinc-300"
                  )}
                >
                  <div>
                    <span className="block text-sm font-medium text-zinc-950">
                      Con traslado
                    </span>
                    <span className="block text-xs text-zinc-600 mt-0.5">
                      Recojo o transporte especial
                    </span>
                  </div>
                  <span
                    className={cn(
                      "size-4 rounded-full border flex items-center justify-center shrink-0",
                      value ? "border-zinc-900 bg-zinc-900" : "border-zinc-300 bg-white"
                    )}
                    aria-hidden="true"
                  >
                    {value && <span className="size-1.5 rounded-full bg-white" />}
                  </span>
                </button>
              </div>
            )}
          />

          <AnimatePresence mode="wait">
            {incluyeTraslado ? (
              <m.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="precioTraslado"
                        className="block text-sm font-medium text-zinc-800 mb-2"
                      >
                        Precio del traslado
                      </label>
                      <div className="h-10 flex items-center rounded-md border border-zinc-300 bg-white px-3 hover:border-zinc-400 focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900 transition-colors">
                        <span className="text-xs font-medium text-zinc-500 mr-1.5 select-none">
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
                              className="w-full bg-transparent text-sm font-medium text-zinc-950 placeholder:text-zinc-500 outline-none tabular-nums"
                            />
                          )}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="tipoPagoTraslado"
                        className="block text-sm font-medium text-zinc-800 mb-2"
                      >
                        Tipo de pago
                      </label>
                      <div className="relative">
                        <Controller
                          control={form.control}
                          name="tipoPagoTraslado"
                          render={({ field: { value, onChange } }) => (
                            <select
                              id="tipoPagoTraslado"
                              value={value || ""}
                              onChange={onChange}
                              className="h-10 w-full appearance-none rounded-md border border-zinc-300 bg-white pl-3 pr-9 text-sm text-zinc-950 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none transition-colors cursor-pointer"
                            >
                              <option value="">Seleccione tipo</option>
                              {tiposPago.map((tipo) => (
                                <option key={tipo.id} value={tipo.id}>
                                  {tipo.nombre}
                                </option>
                              ))}
                            </select>
                          )}
                        />
                        <ChevronDownIcon
                          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-800 mb-2">
                        Hora programada
                      </label>
                      <Controller
                        control={form.control}
                        name="horaTraslado"
                        render={({ field: { value, onChange } }) => (
                          <TimeInput
                            name="horaTraslado"
                            value={value}
                            onChange={onChange}
                            aria-label="Hora de traslado"
                            classNames={{
                              base: "w-full",
                              inputWrapper:
                                "!bg-white border border-zinc-300 hover:!bg-white hover:border-zinc-400 focus-within:!border-zinc-900 focus-within:!ring-1 focus-within:!ring-zinc-900 rounded-md h-10 min-h-10 px-3 transition-colors",
                              input: "!text-zinc-950 font-medium text-sm tabular-nums",
                              segment:
                                "!text-zinc-950 data-[editable=true]:!text-zinc-950 data-[placeholder=true]:!text-zinc-500 font-medium tabular-nums text-sm px-1 py-0.5 rounded focus:!bg-zinc-900 focus:!text-white focus:!outline-none transition-colors",
                            }}
                          />
                        )}
                      />
                      {form.formState.errors.horaTraslado && (
                        <p className="text-xs text-rose-700 mt-1.5">
                          {String(form.formState.errors.horaTraslado.message)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="observacionesTraslado"
                      className="block text-sm font-medium text-zinc-800 mb-2"
                    >
                      Observaciones o notas del recojo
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
                          className="w-full rounded-md border border-zinc-300 bg-white p-3 text-sm text-zinc-950 placeholder:text-zinc-500 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none transition-colors resize-none"
                        />
                      )}
                    />
                  </div>
                </div>
              </m.div>
            ) : null}
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
});

ReviewAndPaymentForm.displayName = "ReviewAndPaymentForm";

export default ReviewAndPaymentForm;
