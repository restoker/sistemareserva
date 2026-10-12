"use client";

import React from "react";
import { Button } from "@heroui/react";
import { Icon } from "@iconify/react";
import { cn } from "@heroui/react";
import { useFormContext } from "react-hook-form";

import VerticalSteps from "./vertical-steps";
import RowSteps from "./row-steps";
import MultistepNavigationButtons from "./multistep-navigation-buttons";

export type MultiStepSidebarProps = React.HTMLAttributes<HTMLDivElement> & {
  currentPage: number;
  onBack: () => void;
  onNext: () => void;
  onChangePage: (page: number) => void;
};

const stepperClasses = cn(
  // light mode variables
  "[--step-color:hsl(var(--heroui-primary-500))]",
  "[--active-color:hsl(var(--heroui-primary-600))]",
  "[--inactive-border-color:hsl(var(--heroui-default-200))]",
  "[--inactive-bar-color:hsl(var(--heroui-default-200))]",
  "[--inactive-color:hsl(var(--heroui-default-400))]",
  // dark mode variables
  "dark:[--step-color:hsl(var(--heroui-primary-400))]",
  "dark:[--active-color:hsl(var(--heroui-primary-400))]",
  "dark:[--active-border-color:rgba(255,255,255,0.4)]",
  "dark:[--inactive-border-color:rgba(255,255,255,0.12)]",
  "dark:[--inactive-bar-color:rgba(255,255,255,0.08)]",
  "dark:[--inactive-color:rgba(255,255,255,0.35)]",
);

const stepsData = [
  {
    title: "General",
    description: "Información del alojamiento y habitación",
  },
  {
    title: "Huésped(es)",
    description: "Registro de huéspedes y acompañantes",
  },
  {
    title: "Facturación (RUC)",
    description: "Emisión de factura con RUC (Opcional)",
  },
  {
    title: "Pago y Confirmación",
    description: "Resumen de estancia y cobro final",
  },
];

const MultiStepSidebar = React.forwardRef<HTMLDivElement, MultiStepSidebarProps>(
  ({ children, className, currentPage, onBack, onNext, onChangePage, ...props }, ref) => {
    const totalSteps = stepsData.length;
    const progressPercentage = Math.round(((currentPage + 1) / totalSteps) * 100);

    const formContext = useFormContext();
    const watch = formContext?.watch;

    const numHuespedes = watch ? Number(watch("numHuespedes") || 0) : 0;
    const precioHabitacion = watch ? Number(watch("precioHabitacion") || 0) : 0;
    const tipoPagoId = watch ? watch("tipoPagoId") : "";
    const dataRange = watch ? watch("dataRange") : null;
    const huespedes = watch ? (watch("huespedes") || []) : [];
    const incluyeRuc = watch ? watch("incluyeRuc") : false;
    const ruc = watch ? watch("ruc") : "";
    const razonSocial = watch ? watch("razonSocial") : "";

    // Validations based on all editable required fields
    const isStep0Valid =
      precioHabitacion > 0 &&
      numHuespedes > 0 &&
      Boolean(tipoPagoId && tipoPagoId.trim() !== "") &&
      Boolean(dataRange && dataRange.start && dataRange.end);

    const isStep1Valid = isStep0Valid && huespedes.length === numHuespedes;

    const isStep2Valid = isStep1Valid && (
      !incluyeRuc || (Boolean(ruc && ruc.trim().length === 11) && Boolean(razonSocial && razonSocial.trim().length > 0))
    );

    const isNextDisabled =
      currentPage === 0
        ? !isStep0Valid
        : currentPage === 1
          ? !isStep1Valid
          : currentPage === 2
            ? !isStep2Valid
            : false;

    // Prevent jumping forward to unvalidated steps via step clicking
    const handleStepChange = (targetStep: number) => {
      if (targetStep === currentPage) return;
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
        if (isStep0Valid && isStep1Valid && isStep2Valid) {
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
        className={cn("flex h-[calc(100vh-40px)] w-full gap-x-6 p-2 lg:p-4", className)}
        {...props}
      >
        {/* Desktop Sidebar (AWWWARDS / GPT-TASTE GLASS PANEL) */}
        <div className="relative hidden h-full w-[360px] shrink-0 flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white/70 p-7 shadow-xl backdrop-blur-2xl transition-all duration-300 xl:flex dark:border-zinc-800/80 dark:bg-zinc-950/80 dark:shadow-2xl">
          {/* Subtle Ambient Radial Glows */}
          <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl dark:bg-primary/20" />
          <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-secondary/10 blur-3xl dark:bg-secondary/20" />

          {/* Top Section: Navigation & Brand Header */}
          <div className="relative z-10 flex flex-col gap-y-6">
            <div className="flex items-center justify-between">
              <Button
                className="group relative flex items-center gap-2 overflow-hidden rounded-full border border-slate-200/80 bg-slate-100/80 px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-md hover:bg-slate-200/80 hover:text-slate-900 dark:border-zinc-700/60 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
                isDisabled={currentPage === 0}
                variant="flat"
                onPress={onBack}
              >
                <Icon
                  icon="solar:arrow-left-linear"
                  className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1"
                />
                <span>Volver</span>
              </Button>

              {/* Status Badge */}
              <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                <span>CHECK-IN</span>
              </div>
            </div>

            {/* Hotel Brand Header */}
            <div>
              <div className="flex items-center gap-2">
                <Icon icon="solar:bed-bold-duotone" className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Sol del Oriente
                </h2>
              </div>
              <p className="mt-1.5 text-xs font-normal leading-relaxed text-slate-500 dark:text-zinc-400">
                Complete el formulario paso a paso para procesar la recepción de huéspedes.
              </p>
            </div>

            {/* Desktop Vertical Steps */}
            <div className="mt-2">
              <VerticalSteps
                className={stepperClasses}
                color="primary"
                currentStep={currentPage}
                steps={stepsData}
                onStepChange={handleStepChange}
              />
            </div>
          </div>

          {/* Bottom Section: Progress Gauge & Support Card */}
          <div className="relative z-10 mt-auto flex flex-col gap-y-4 pt-6">
            {/* Progress Bar */}
            <div className="rounded-2xl border border-slate-200/60 bg-slate-50/80 p-3.5 backdrop-blur-md dark:border-zinc-800/60 dark:bg-zinc-900/50">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-zinc-400">Progreso total</span>
                <span className="text-primary">{progressPercentage}%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>

            {/* Reception Micro Support Badge */}
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/60 bg-white/40 p-3 backdrop-blur-md dark:border-zinc-800/60 dark:bg-zinc-900/40">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon icon="solar:headphones-round-bold-duotone" className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                  Asistencia de Recepción
                </span>
                <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                  ¿Dudas en el registro? Contacte a soporte interno
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Content Area & Mobile Header */}
        <div className="flex h-full w-full flex-col items-center overflow-y-auto">
          {/* Mobile Header Bar (Glass Floating Pill) */}
          <div className="sticky top-0 z-20 w-full rounded-2xl border border-slate-200/80 bg-white/80 p-3 shadow-md backdrop-blur-xl xl:hidden dark:border-zinc-800/80 dark:bg-zinc-950/80">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <Icon icon="solar:bed-bold-duotone" className="h-5 w-5 text-primary" />
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Sol del Oriente
                  </span>
                </div>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                  Paso {currentPage + 1} de {totalSteps}
                </span>
              </div>
              <div className="flex justify-center">
                <RowSteps
                  className={cn("px-2", stepperClasses)}
                  currentStep={currentPage}
                  steps={stepsData.map((s) => ({ title: s.title }))}
                  onStepChange={handleStepChange}
                />
              </div>
            </div>
          </div>

          {/* Form Content Wrapper */}
          <div className="flex h-full w-full flex-col p-2 sm:max-w-xl md:max-w-4xl lg:max-w-4xl lg:p-6">
            {children}
            <MultistepNavigationButtons
              backButtonProps={{ isDisabled: currentPage === 0 }}
              className="mt-6 lg:hidden"
              nextButtonProps={{
                isDisabled: isNextDisabled,
                disabled: isNextDisabled,
                children:
                  currentPage === 0
                    ? "Continuar a Huéspedes"
                    : currentPage === 1
                      ? "Continuar a Facturación"
                      : currentPage === 2
                        ? "Continuar a Pago"
                        : "Finalizar Registro",
              }}
              onBack={onBack}
              onNext={handleNext}
            />
          </div>
        </div>
      </div>
    );
  },
);

MultiStepSidebar.displayName = "MultiStepSidebar";

export default MultiStepSidebar;


