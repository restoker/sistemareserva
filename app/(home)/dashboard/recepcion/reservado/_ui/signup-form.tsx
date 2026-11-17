'use client';

import React from "react";
import { DateRangePicker } from "@heroui/react";
import { Habitacion } from "@/interfaces/habitacion";
import { Controller, useFormContext } from "react-hook-form";
import { today } from "@internationalized/date";
import {
  CalendarIcon,
  LockClosedIcon,
} from "@heroicons/react/24/outline";
import { Reserva, TipoPago } from "@/interfaces";
import {
  CheckInStepShell,
  GuestCountField,
} from "../../_ui/CheckInStepShell";

export type SignUpFormProps = React.HTMLAttributes<HTMLDivElement> & {
  roomData: Habitacion;
  tiposPago: TipoPago[];
  reservas: Reserva[];
  reserva: Reserva;
};

function formatDateTime(value: Date | string | undefined): string {
  if (!value) return "—";
  const dtFormat = new Date(value);
  if (Number.isNaN(dtFormat.getTime())) return "—";

  const fecha = dtFormat.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const hora = dtFormat.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return `${fecha}, ${hora}`;
}

function formatEstadoReserva(estado: Reserva["estado"]): string {
  switch (estado) {
    case "confirmado-recojo":
      return "Confirmada con recojo";
    case "confirmado":
      return "Reserva confirmada";
    case "no-confirmado":
      return "Pendiente de confirmar";
    default:
      return estado ? String(estado) : "Reserva";
  }
}

const SignUpForm = React.forwardRef<HTMLDivElement, SignUpFormProps>(
  ({ className, roomData, tiposPago, reservas: _reservas, reserva, ...props }, ref) => {
    void _reservas;
    const { control, watch } = useFormContext();

    const numHuespedes = Number(watch("numHuespedes") || 0);
    const totalAcordado = Number(reserva.pago || 0);
    const adelantoAbonado = Number(reserva.adelanto || 0);
    const saldoPendiente = Math.max(0, totalAcordado - adelantoAbonado);
    const duracionDias = Number(reserva.duracion || 0);
    const tipoPagoNombre =
      tiposPago.find((tipo) => tipo.id === reserva.tipoPagoId)?.nombre || "Definido en reserva";

    return (
      <CheckInStepShell
        ref={ref}
        {...props}
        className={className}
        roomNumber={roomData.numero}
        roomCategory={roomData.tipoHabitacion?.nombre}
        roomCapacity={roomData.capacidad}
        modeLabel="Check-in con reserva"
        title={`Habitación ${roomData.numero}`}
        subtitle="Verifique los datos preacordados de la reserva e indique la cantidad de huéspedes que ingresan."
        headerExtra={
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
            <div className="flex flex-wrap items-center gap-2 text-zinc-300">
              <span className="text-zinc-400">Titular de reserva:</span>
              <span className="font-medium text-zinc-100">
                {reserva.clienteReservante?.nombreCompleto || "Sin titular registrado"}
              </span>
            </div>
            <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-400">
              {formatEstadoReserva(reserva.estado)}
            </span>
          </div>
        }
      >
        {/* Keep dataRange registered cleanly in RHF without visual clutter */}
        <div className="hidden" aria-hidden="true">
          <Controller
            control={control}
            name="dataRange"
            rules={{ required: true }}
            render={({ field: { value } }) => (
              <DateRangePicker
                value={value}
                aria-label="Rango de fechas reservado"
                hideTimeZone
                granularity="minute"
                isDisabled
                minValue={today("America/Lima")}
              />
            )}
          />
          <Controller
            control={control}
            name="total"
            render={({ field: { value } }) => (
              <input type="hidden" value={value ?? totalAcordado} readOnly />
            )}
          />
          <Controller
            control={control}
            name="tipoPagoId"
            render={({ field: { value } }) => (
              <input type="hidden" value={value ?? reserva.tipoPagoId} readOnly />
            )}
          />
          <Controller
            control={control}
            name="adelanto"
            render={({ field: { value } }) => (
              <input type="hidden" value={value ?? adelantoAbonado} readOnly />
            )}
          />
        </div>

        {/* Resumen bloqueado de la reserva */}
        <section
          aria-label="Condiciones de la reserva"
          className="rounded-lg border border-zinc-800 bg-zinc-900/50 overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-zinc-800 bg-zinc-900/80">
            <div className="flex items-center gap-2 text-[13px] font-medium text-zinc-200">
              <CalendarIcon className="w-4 h-4 text-zinc-400 shrink-0" />
              <span>Condiciones de la reserva</span>
            </div>
            <span className="flex items-center gap-1 text-xs text-zinc-400">
              <LockClosedIcon className="w-3.5 h-3.5" />
              <span>Solo lectura</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-zinc-800">
            <div className="bg-[#121214] px-4 py-3">
              <p className="text-[13px] text-zinc-400">Entrada</p>
              <p className="mt-1 text-sm font-medium text-zinc-100 tabular-nums">
                {formatDateTime(reserva.fechaEntrada)}
              </p>
            </div>
            <div className="bg-[#121214] px-4 py-3">
              <p className="text-[13px] text-zinc-400">Salida</p>
              <p className="mt-1 text-sm font-medium text-zinc-100 tabular-nums">
                {formatDateTime(reserva.fechaSalida)}
              </p>
            </div>
            <div className="bg-[#121214] px-4 py-3">
              <p className="text-[13px] text-zinc-400">Duración</p>
              <p className="mt-1 text-sm font-medium text-zinc-100 tabular-nums">
                {duracionDias}{' '}
                <span className="text-xs font-normal text-zinc-400">
                  {duracionDias === 1 ? 'día' : 'días'}
                </span>
              </p>
            </div>
          </div>

          <div className="border-t border-zinc-800 grid grid-cols-2 sm:grid-cols-4 gap-px bg-zinc-800">
            <div className="bg-[#121214] px-4 py-3">
              <p className="text-[13px] text-zinc-400">Método de pago</p>
              <p className="mt-1 text-sm font-medium text-zinc-100 truncate">
                {tipoPagoNombre}
              </p>
            </div>
            <div className="bg-[#121214] px-4 py-3">
              <p className="text-[13px] text-zinc-400">Total acordado</p>
              <p className="mt-1 text-sm font-semibold text-zinc-100 tabular-nums">
                S/ {totalAcordado.toFixed(2)}
              </p>
            </div>
            <div className="bg-[#121214] px-4 py-3">
              <p className="text-[13px] text-zinc-400">Adelanto abonado</p>
              <p className="mt-1 text-sm font-medium text-zinc-200 tabular-nums">
                S/ {adelantoAbonado.toFixed(2)}
              </p>
            </div>
            <div className="bg-[#121214] px-4 py-3">
              <p className="text-[13px] text-zinc-400">Saldo pendiente</p>
              <p
                className={`mt-1 text-sm font-semibold tabular-nums ${
                  saldoPendiente > 0 ? "text-amber-300" : "text-emerald-400"
                }`}
              >
                S/ {saldoPendiente.toFixed(2)}
              </p>
            </div>
          </div>

          {reserva.observacion && (
            <div className="border-t border-zinc-800 px-4 py-2.5 bg-zinc-900/30 text-[13px] text-zinc-300">
              <span className="text-zinc-400 font-medium">Observación: </span>
              <span>{reserva.observacion}</span>
            </div>
          )}
        </section>

        {/* Único campo editable requerido para continuar al paso de huéspedes */}
        <div className="space-y-2">
          <Controller
            control={control}
            name="numHuespedes"
            render={({ field: { value, onChange } }) => (
              <GuestCountField
                value={value}
                capacity={roomData.capacidad}
                onChange={onChange}
                emphasized
              />
            )}
          />
          {numHuespedes <= 0 && (
            <p className="text-[13px] text-zinc-400">
              Indique al menos 1 huésped para habilitar el registro de acompañantes.
            </p>
          )}
        </div>
      </CheckInStepShell>
    );
  }
);

SignUpForm.displayName = "SignUpForm";

export default SignUpForm;
