"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@heroui/react";
import { useFormContext } from "react-hook-form";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

import VerticalSteps from "./vertical-steps";
import RowSteps from "./row-steps";
import MultistepNavigationButtons from "./multistep-navigation-buttons";

export type MultiStepSidebarProps = React.HTMLAttributes<HTMLDivElement> & {
  currentPage: number;
  onBack: () => void;
  onNext: () => void;
  onChangePage: (page: number) => void;
  skipRucStep?: boolean;
};

const stepperClasses = cn(
  "[--step-color:#18181b]",
  "[--step-fg-color:#ffffff]",
  "[--active-color:#18181b]",
  "[--active-border-color:#18181b]",
  "[--complete-background-color:#18181b]",
  "[--complete-border-color:#18181b]",
  "[--inactive-border-color:#d4d4d8]",
  "[--inactive-bar-color:#e4e4e7]",
  "[--inactive-color:#71717a]",
);

const allStepsData = [
  {
    page: 0,
    title: "General",
    description: "Fechas, tarifa y forma de pago",
  },
  {
    page: 1,
    title: "Huéspedes",
    description: "Registro de titular y acompañantes",
  },
  {
    page: 2,
    title: "Facturación (RUC)",
    description: "Datos fiscales opcionales",
  },
  {
    page: 3,
    title: "Confirmación",
    description: "Comprobante, traslado y cierre",
  },
];

const MultiStepSidebar = React.forwardRef<HTMLDivElement, MultiStepSidebarProps>(
  ({ children, className, currentPage, onBack, onNext, onChangePage, skipRucStep = false, ...props }, ref) => {
    const visibleSteps = React.useMemo(
      () =>
        allStepsData
          .filter((step) => !(skipRucStep && step.page === 2))
          .map((step) =>
            skipRucStep && step.page === 3
              ? { ...step, description: "Resumen, traslado y cierre" }
              : step
          ),
      [skipRucStep]
    );

    const totalSteps = visibleSteps.length;
    const visualStepIndex = Math.max(
      0,
      visibleSteps.findIndex((step) => step.page === currentPage)
    );
    const progressPercentage = Math.round(((visualStepIndex + 1) / totalSteps) * 100);

    const formContext = useFormContext();
    const watch = formContext?.watch;

    const numHuespedes = watch ? Number(watch("numHuespedes") || 0) : 0;
    const precioHabitacion = watch ? Number(watch("precioHabitacion") || 0) : 0;
    const tipoPagoId = watch ? watch("tipoPagoId") : "";
    const dataRange = watch ? watch("dataRange") : null;
    const huespedes = watch ? watch("huespedes") || [] : [];
    const incluyeRuc = watch ? watch("incluyeRuc") : false;
    const ruc = watch ? watch("ruc") : "";
    const razonSocial = watch ? watch("razonSocial") : "";

    const isStep0Valid =
      precioHabitacion > 0 &&
      numHuespedes > 0 &&
      Boolean(tipoPagoId && tipoPagoId.trim() !== "") &&
      Boolean(dataRange && dataRange.start && dataRange.end);

    const isStep1Valid = isStep0Valid && huespedes.length === numHuespedes;

    const isStep2Valid =
      isStep1Valid &&
      (!incluyeRuc ||
        (Boolean(ruc && ruc.trim().length === 11) &&
          Boolean(razonSocial && razonSocial.trim().length > 0)));

    const isNextDisabled =
      currentPage === 0
        ? !isStep0Valid
        : currentPage === 1
          ? !isStep1Valid
          : currentPage === 2
            ? !isStep2Valid
            : false;

    const handleStepChange = (targetVisualIndex: number) => {
      const targetStep = visibleSteps[targetVisualIndex]?.page;
      if (targetStep === undefined || targetStep === currentPage) return;
      if (targetStep < currentPage) {
        onChangePage(targetStep);
        return;
      }
      if (targetStep === 1) {
        if (isStep0Valid) {
          onChangePage(targetStep);
        }
        return;
      }
      if (targetStep === 2) {
        if (isStep0Valid && isStep1Valid) {
          onChangePage(targetStep);
        }
        return;
      }
      if (targetStep === 3) {
        if (skipRucStep ? isStep0Valid && isStep1Valid : isStep0Valid && isStep1Valid && isStep2Valid) {
          onChangePage(targetStep);
        }
        return;
      }
    };

    const handleNext = () => {
      if (currentPage === 0 && !isStep0Valid) return;
      if (currentPage === 1 && !isStep1Valid) return;
      if (currentPage === 2 && !isStep2Valid) return;
      onNext();
    };

    return (
      <div
        ref={ref}
        data-ui="checkin-wizard"
        className={cn("w-full space-y-6", className)}
        {...props}
      >
        {/* Page Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-200">
          <div className="space-y-1.5 min-w-0">
            <Link
              href="/dashboard/recepcion"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
            >
              <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
              <span>Volver a recepción</span>
            </Link>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
              Registro de alojamiento
            </h1>
            <p className="text-sm text-zinc-600">
              Complete los pasos para registrar la estancia, los huéspedes y el comprobante de pago.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-end shrink-0">
            <span className="text-xs font-medium text-zinc-600 tabular-nums">
              Paso {visualStepIndex + 1} de {totalSteps} ({progressPercentage}%)
            </span>
          </div>
        </header>

        {/* Mobile / Tablet Horizontal Stepper */}
        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3 xl:hidden">
          <div className="flex justify-start sm:justify-center overflow-x-auto">
            <RowSteps
              className={cn("px-1", stepperClasses)}
              currentStep={visualStepIndex}
              steps={visibleSteps.map((s) => ({ title: s.title }))}
              onStepChange={handleStepChange}
            />
          </div>
        </div>

        {/* Desktop 12-col Grid: 3-col Sticky Steps + 9-col Active Form */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Desktop Vertical Step Rail */}
          <aside className="hidden xl:flex xl:col-span-3 xl:sticky xl:top-4 flex-col rounded-lg border border-zinc-200 bg-white p-5 space-y-5">
            <div className="flex items-center justify-between pb-3.5 border-b border-zinc-200">
              <span className="text-sm font-semibold text-zinc-950">
                Pasos del check-in
              </span>
              <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-700 tabular-nums">
                {visualStepIndex + 1}/{totalSteps}
              </span>
            </div>

            <VerticalSteps
              className={stepperClasses}
              color="default"
              currentStep={visualStepIndex}
              steps={visibleSteps}
              onStepChange={handleStepChange}
            />

            <div className="pt-4 border-t border-zinc-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-600">Avance del registro</span>
                <span className="font-semibold text-zinc-950 tabular-nums">
                  {progressPercentage}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
                <div
                  className="h-full rounded-full bg-zinc-900 transition-[width] duration-300 ease-out"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          </aside>

          {/* Form Content Area */}
          <div className="xl:col-span-9 min-w-0 w-full">
            <div className="w-full max-w-4xl">
              {children}
              {currentPage < 3 && (
                <MultistepNavigationButtons
                  backButtonProps={{ isDisabled: currentPage === 0 }}
                  className="mt-6 pt-4 border-t border-zinc-200 lg:hidden justify-between"
                  nextButtonProps={{
                    isDisabled: isNextDisabled,
                    disabled: isNextDisabled,
                    children:
                      currentPage === 0
                        ? "Continuar a huéspedes"
                        : currentPage === 1
                          ? skipRucStep
                            ? "Continuar a confirmación"
                            : "Continuar a facturación"
                          : "Continuar a pago",
                  }}
                  onBack={onBack}
                  onNext={handleNext}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    );
  },
);

MultiStepSidebar.displayName = "MultiStepSidebar";

export default MultiStepSidebar;
