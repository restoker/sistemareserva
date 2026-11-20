"use client";

import React, { useState } from "react";
import { Accordion, AccordionItem, addToast, Spinner, Tooltip, useDisclosure, cn } from "@heroui/react";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { Pais, TipoDocumento } from "@/interfaces";
import {
  ChevronDownIcon,
  MagnifyingGlassIcon,
  UsersIcon,
  UserIcon,
  PhoneIcon,
  HomeIcon,
  TrashIcon,
  UserPlusIcon,
  IdentificationIcon,
  CalendarIcon,
  QrCodeIcon,
  ArrowPathIcon,
  ClipboardDocumentIcon,
  ArrowTopRightOnSquareIcon,
  ArrowDownTrayIcon,
  ClockIcon,
  CheckIcon,
  EyeIcon,
  EyeSlashIcon,
} from "@heroicons/react/24/outline";
import { getInfoDocumento } from "@/server/actions/get-info-reservante";
import FormInfoNewHuesped from "./FormInfoNewHuesped";
import { generateTokenForRoom } from "@/server/actions/hospedaje/tokens-action";
import QRCode from "qrcode";
import {
  CHECKIN_LABEL_CLASS,
  CHECKIN_SELECT_CLASS,
} from "../../_ui/CheckInStepShell";

export interface QrPassengerItem {
  person: number;
  title: string;
  role: string;
  url: string;
  qrDataUrl: string;
}

export type CompanyInformationFormProps = React.HTMLAttributes<HTMLDivElement> & {
  tiposDocumento: TipoDocumento[];
  paises: Pais[];
  setLoading: (loading: boolean) => void;
  roomId?: string;
};

const INPUT_CLASS =
  "h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-zinc-300 transition-colors";

const CompanyInformationForm = React.forwardRef<HTMLDivElement, CompanyInformationFormProps>(
  ({ className, tiposDocumento, paises, setLoading, roomId, ...props }, ref) => {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const { watch, control, setValue } = useFormContext();

    const [qrList, setQrList] = useState<QrPassengerItem[]>([]);
    const [isGeneratingQr, setIsGeneratingQr] = useState(false);
    const [showQrSection, setShowQrSection] = useState(false);
    const [copiedPerson, setCopiedPerson] = useState<number | null>(null);
    const [activeToken, setActiveToken] = useState<string | null>(null);

    const { fields, append, remove } = useFieldArray({
      name: "huespedes",
    });

    const numHuespedesEsperados = Number(watch("numHuespedes")) || 1;
    const isGuestCountComplete = fields.length >= numHuespedesEsperados && fields.length > 0;
    const remainingGuests = Math.max(0, numHuespedesEsperados - fields.length);

    // Dynamic QR generation function for all passengers
    const generateDynamicQrs = async (newToken: string, totalPersonas: number) => {
      const list: QrPassengerItem[] = [];
      const baseUrl = process.env.NEXT_PUBLIC_URL;

      for (let i = 1; i <= totalPersonas; i++) {
        const targetUrl = `${baseUrl}/registro/huesped?token=${encodeURIComponent(newToken)}&person=${i}`;
        const qrDataUrl = await QRCode.toDataURL(targetUrl, {
          width: 320,
          margin: 2,
          color: {
            dark: "#09090b",
            light: "#ffffff",
          },
          errorCorrectionLevel: "H",
        });

        list.push({
          person: i,
          title: `Pasajero ${i}`,
          role: i === 1 ? "Titular" : "Acompañante",
          url: targetUrl,
          qrDataUrl,
        });
      }

      setQrList(list);
      setActiveToken(newToken);
      setShowQrSection(true);
    };

    // Handler for button "Hospedar mediante QR"
    const handleHospedarMedianteQr = async () => {
      const currentRoomId = roomId || (watch("habitacionId") as string);
      if (!currentRoomId) {
        addToast({
          title: "Habitación requerida",
          description: "No se ha detectado una habitación seleccionada. Por favor verifique el paso anterior.",
          color: "warning",
        });
        return;
      }

      const numEsperados = Number(watch("numHuespedes")) || 0;
      const totalPasajeros = Math.max(numEsperados > 0 ? numEsperados : fields.length || 1, 1);

      setIsGeneratingQr(true);
      try {
        const res = await generateTokenForRoom(currentRoomId, totalPasajeros);

        if (!res || !res.ok || !res.newToken) {
          addToast({
            title: "Error al generar token",
            description: res?.msg || "No fue posible generar el token de acceso para la habitación.",
            color: "danger",
          });
          return;
        }

        await generateDynamicQrs(res.newToken, totalPasajeros);

        addToast({
          title: "Códigos QR Generados",
          description: `Se han generado ${totalPasajeros} QR(s) con vigencia de 30 minutos para auto-registro.`,
          color: "success",
        });
      } catch (err) {
        console.error("Error al hospedar mediante QR:", err);
        addToast({
          title: "Error inesperado",
          description: "Ocurrió un inconveniente al generar los códigos QR.",
          color: "danger",
        });
      } finally {
        setIsGeneratingQr(false);
      }
    };

    const copyToClipboard = async (url: string, personIndex: number) => {
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(url);
        } else {
          const textArea = document.createElement("textarea");
          textArea.value = url;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand("copy");
          document.body.removeChild(textArea);
        }
        setCopiedPerson(personIndex);
        setTimeout(() => setCopiedPerson(null), 2500);
        addToast({
          title: "Enlace copiado",
          description: `Enlace del Pasajero ${personIndex} copiado al portapapeles.`,
          color: "success",
        });
      } catch (err) {
        console.error("Error al copiar enlace:", err);
      }
    };

    const downloadQr = (qrDataUrl: string, title: string) => {
      const link = document.createElement("a");
      link.href = qrDataUrl;
      link.download = `QR-${title.replace(/\s+/g, "_")}.png`;
      link.click();
    };

    const searchDocument = async (index: number, tipo: string, numero: string) => {
      if (!tipo || !numero) {
        addToast({
          title: "Campos requeridos",
          description: "Seleccione un tipo de documento e ingrese el número antes de buscar.",
          color: "warning",
        });
        return;
      }
      setLoading(true);
      try {
        const response = await getInfoDocumento(tipo, numero);
        if (response && response.ok) {
          if (response.isDNI) {
            setValue(`huespedes.${index}.nombreCompleto`, `${response.data.nombres} ${response.data.apellidos}`);
          } else if (response.isRuc) {
            setValue(`huespedes.${index}.nombreCompleto`, response.data.name);
            setValue(`huespedes.${index}.direccion`, response.data.address || "");
          } else if (response.isCurrent) {
            setValue(`huespedes.${index}.nombreCompleto`, response.data.nombreCompleto || "");
            setValue(`huespedes.${index}.direccion`, response.data.direccion || "");
            setValue(`huespedes.${index}.telefono`, response.data.telefono || "");
            const resData = response.data as any;
            if (resData.edad) setValue(`huespedes.${index}.edad`, Number(resData.edad));
            if (resData.genero) setValue(`huespedes.${index}.genero`, resData.genero);
          }
          addToast({
            title: "Búsqueda exitosa",
            description: "Información del huésped cargada correctamente.",
            color: "success",
          });
        } else {
          addToast({
            title: "Sin resultados",
            description: "No se encontró información para el documento ingresado.",
            color: "warning",
          });
        }
      } catch (err) {
        console.error("Error al buscar documento:", err);
      } finally {
        setLoading(false);
      }
    };

    return (
      <>
        <FormInfoNewHuesped
          append={append}
          isOpen={isOpen}
          onOpen={onOpen}
          onOpenChange={onOpenChange}
          tiposDocumento={tiposDocumento}
          paises={paises}
          roomId={roomId || (watch("habitacionId") as string)}
          persons={numHuespedesEsperados}
          token={activeToken || undefined}
        />

        <div
          ref={ref}
          data-ui="checkin-guests-form"
          className={cn(
            "relative w-full max-w-4xl mx-auto rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-100 text-left overflow-hidden",
            className
          )}
          {...props}
        >
          {/* Header matching CheckInStepShell */}
          <header className="border-b border-zinc-800 bg-zinc-900/50 px-5 py-4 sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-zinc-100">
                    Registro de huéspedes
                  </h2>
                  <span
                    className={cn(
                      "rounded-md border px-2 py-0.5 text-xs font-medium tabular-nums",
                      isGuestCountComplete
                        ? "border-emerald-900/70 bg-[#172a1d] text-[#3fc07a]"
                        : "border-zinc-800 bg-zinc-900 text-zinc-300"
                    )}
                  >
                    {fields.length} de {numHuespedesEsperados}{" "}
                    {numHuespedesEsperados === 1 ? "huésped" : "huéspedes"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-zinc-400 leading-relaxed">
                  {isGuestCountComplete
                    ? "Todos los huéspedes esperados están registrados. Verifique sus datos antes de continuar."
                    : `Falta registrar ${remainingGuests} ${remainingGuests === 1 ? "pasajero" : "pasajeros"}. Ingrese los datos manualmente o genere códigos QR.`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 sm:pt-0.5">
                <button
                  type="button"
                  disabled={isGeneratingQr}
                  onClick={handleHospedarMedianteQr}
                  className="h-9 inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 hover:border-zinc-600 px-3.5 text-xs sm:text-[13px] font-medium text-zinc-100 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGeneratingQr ? (
                    <Spinner size="sm" color="default" />
                  ) : (
                    <QrCodeIcon className="w-4 h-4 text-zinc-300 shrink-0" />
                  )}
                  <span>{qrList.length > 0 ? "Regenerar QR" : "Hospedar mediante QR"}</span>
                </button>

                {fields.length > 0 && fields.length < numHuespedesEsperados && (
                  <button
                    type="button"
                    onClick={onOpen}
                    className="h-9 inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-100 hover:bg-white active:bg-zinc-200 px-3.5 text-xs sm:text-[13px] font-semibold text-zinc-950 transition-colors cursor-pointer"
                  >
                    <UserPlusIcon className="w-4 h-4 shrink-0" />
                    <span>Agregar huésped</span>
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Main Body */}
          <div className="p-5 sm:p-6 space-y-1">
            {/* Dynamic QR Auto-Registration Panel */}
            {qrList.length > 0 && (
              <section
                aria-label="Códigos QR de auto-registro"
                className="rounded-lg border border-zinc-800 bg-[#121214] overflow-hidden"
              >
                <div
                  className={cn(
                    "flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-zinc-900/50",
                    showQrSection && "border-b border-zinc-800"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <QrCodeIcon className="w-4 h-4 text-zinc-300 shrink-0" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-zinc-100">
                          Auto-registro por código QR
                        </h3>
                        <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                          <ClockIcon className="w-3.5 h-3.5 text-zinc-400" />
                          Vigencia: 30 min
                        </span>
                        {!showQrSection && (
                          <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-xs text-zinc-400 tabular-nums">
                            {qrList.length} {qrList.length === 1 ? "código oculto" : "códigos ocultos"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                    <Tooltip content="Regenerar códigos QR">
                      <button
                        type="button"
                        disabled={isGeneratingQr}
                        onClick={handleHospedarMedianteQr}
                        aria-label="Regenerar QR"
                        className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <ArrowPathIcon className={cn("w-4 h-4", isGeneratingQr && "animate-spin")} />
                      </button>
                    </Tooltip>

                    <button
                      type="button"
                      onClick={() => setShowQrSection((prev) => !prev)}
                      aria-label={showQrSection ? "Ocultar códigos QR" : "Mostrar códigos QR"}
                      className="h-8 inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-2.5 text-xs font-medium text-zinc-300 hover:text-zinc-100 transition-colors cursor-pointer"
                    >
                      {showQrSection ? (
                        <>
                          <EyeSlashIcon className="w-3.5 h-3.5" />
                          <span>Ocultar</span>
                        </>
                      ) : (
                        <>
                          <EyeIcon className="w-3.5 h-3.5" />
                          <span>Mostrar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {showQrSection && (
                  <div className="p-4">
                    <div
                      className={cn(
                        "grid gap-4",
                        qrList.length === 1
                          ? "grid-cols-1 max-w-xs"
                          : qrList.length === 2
                            ? "grid-cols-1 sm:grid-cols-2"
                            : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                      )}
                    >
                      {qrList.map((item) => {
                        const isCopied = copiedPerson === item.person;

                        return (
                          <div
                            key={item.person}
                            className="flex flex-col rounded-lg border border-zinc-800 bg-zinc-950 p-4 gap-3"
                          >
                            {/* Passenger Title & Role */}
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="text-sm font-semibold text-zinc-100 tabular-nums">
                                {item.title}
                              </h4>
                              <span
                                className={cn(
                                  "rounded-md px-2 py-0.5 text-xs font-medium",
                                  item.person === 1
                                    ? "bg-zinc-800 text-zinc-100"
                                    : "border border-zinc-800 bg-zinc-900 text-zinc-400"
                                )}
                              >
                                {item.role}
                              </span>
                            </div>

                            {/* Optical QR Frame */}
                            <div className="mx-auto rounded-lg bg-white p-2.5">
                              <img
                                src={item.qrDataUrl}
                                alt={`Código QR de ${item.title}`}
                                className="w-40 h-40 sm:w-44 sm:h-44 object-contain"
                              />
                            </div>

                            {/* Joined URL + Copy Control */}
                            <div className="flex items-stretch min-w-0">
                              <div
                                title={item.url}
                                className="h-8 flex-1 min-w-0 rounded-l-md border border-r-0 border-zinc-800 bg-zinc-900 px-2.5 flex items-center text-xs text-zinc-400 select-all overflow-hidden"
                              >
                                <span className="truncate">{item.url}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(item.url, item.person)}
                                className={cn(
                                  "h-8 inline-flex items-center justify-center gap-1 rounded-r-md border px-2.5 text-xs font-medium transition-colors cursor-pointer shrink-0",
                                  isCopied
                                    ? "border-emerald-900/70 bg-[#172a1d] text-[#3fc07a]"
                                    : "border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
                                )}
                              >
                                {isCopied ? (
                                  <>
                                    <CheckIcon className="w-3.5 h-3.5" />
                                    <span>Copiado</span>
                                  </>
                                ) : (
                                  <>
                                    <ClipboardDocumentIcon className="w-3.5 h-3.5 text-zinc-300" />
                                    <span>Copiar</span>
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Secondary Utility Actions */}
                            <div className="grid grid-cols-2 gap-2">
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noreferrer"
                                className="h-8 inline-flex items-center justify-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-300 hover:text-zinc-100 transition-colors"
                              >
                                <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 text-zinc-400" />
                                <span>Abrir</span>
                              </a>

                              <button
                                type="button"
                                onClick={() => downloadQr(item.qrDataUrl, item.title)}
                                className="h-8 inline-flex items-center justify-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-300 hover:text-zinc-100 transition-colors cursor-pointer"
                              >
                                <ArrowDownTrayIcon className="w-3.5 h-3.5 text-zinc-400" />
                                <span>Guardar</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Guests List / Empty State */}
            {fields.length === 0 ? (
              <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-900/30 px-5 py-2 flex flex-col items-center justify-center text-center gap-3">
                <UsersIcon className="w-6 h-6 text-zinc-400" />
                <div className="space-y-.5 max-w-md">
                  <p className="text-sm font-medium text-zinc-200">
                    Aún no hay huéspedes registrados
                  </p>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Registre los datos de {numHuespedesEsperados}{" "}
                    {numHuespedesEsperados === 1 ? "pasajero" : "pasajeros"} para habilitar el
                    siguiente paso, o genere códigos QR para auto-registro.
                  </p>
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={onOpen}
                    className="h-9 inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-100 hover:bg-white active:bg-zinc-200 px-4 text-xs sm:text-[13px] font-semibold text-zinc-950 transition-colors cursor-pointer"
                  >
                    <UserPlusIcon className="w-4 h-4" />
                    <span>Agregar primer huésped</span>
                  </button>
                  {/* <button
                    type="button"
                    disabled={isGeneratingQr}
                    onClick={handleHospedarMedianteQr}
                    className="h-9 inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-4 text-xs sm:text-[13px] font-medium text-zinc-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <QrCodeIcon className="w-4 h-4 text-zinc-400" />
                    <span>Generar códigos QR</span>
                  </button> */}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <Accordion
                  keepContentMounted
                  aria-label="Información de huéspedes"
                  defaultExpandedKeys={fields.map((_, i) => String(i))}
                  selectionMode="multiple"
                  showDivider={false}
                  className="gap-3 flex flex-col px-0"
                >
                  {fields.map((fieldItem, index) => {
                    const guestTipoDoc = watch(`huespedes.${index}.tipoDocumentoId`);
                    const guestDoc = watch(`huespedes.${index}.numeroDocumento`);
                    const guestNombre = watch(`huespedes.${index}.nombreCompleto`);
                    const guestEdad = watch(`huespedes.${index}.edad`);
                    const guestGenero = watch(`huespedes.${index}.genero`);
                    const guestTelefono = watch(`huespedes.${index}.telefono`);

                    const isGuestComplete = Boolean(
                      guestTipoDoc &&
                      guestDoc &&
                      guestNombre &&
                      guestEdad !== undefined &&
                      guestEdad !== "" &&
                      guestGenero &&
                      guestTelefono
                    );

                    return (
                      <AccordionItem
                        key={fieldItem.id || index}
                        aria-label={`Huésped ${index + 1}`}
                        classNames={{
                          base: "rounded-lg border border-zinc-800 bg-[#121214] overflow-hidden transition-colors hover:border-zinc-700",
                          heading: "px-4 py-3 bg-zinc-900/50",
                          trigger: "py-0 cursor-pointer",
                          title: "text-sm font-medium text-zinc-100",
                          indicator: "text-zinc-400",
                          content: "px-4 pb-5 pt-4 border-t border-zinc-800/80 bg-zinc-950",
                        }}
                        title={
                          <div className="flex items-center justify-between gap-3 w-full pr-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-xs font-medium text-zinc-400 tabular-nums shrink-0">
                                {index + 1}.
                              </span>
                              <div className="flex flex-col min-w-0">
                                <span className="text-sm font-semibold text-zinc-100 truncate">
                                  {guestNombre ? guestNombre : `Huésped ${index + 1}`}
                                </span>
                                <span className="text-xs text-zinc-400 font-normal tabular-nums truncate">
                                  {guestDoc ? `Doc. ${guestDoc}` : "Sin documento registrado"}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={cn(
                                  "hidden sm:inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
                                  isGuestComplete
                                    ? "border border-emerald-900/70 bg-[#172a1d] text-[#3fc07a]"
                                    : "border border-zinc-800 bg-zinc-900 text-zinc-400"
                                )}
                              >
                                {isGuestComplete ? "Completo" : "Pendiente"}
                              </span>

                              <span
                                className={cn(
                                  "rounded-md px-2 py-0.5 text-xs font-medium",
                                  index === 0
                                    ? "bg-zinc-800 text-zinc-100"
                                    : "border border-zinc-800 bg-zinc-900 text-zinc-400"
                                )}
                              >
                                {index === 0 ? "Titular" : "Acompañante"}
                              </span>

                              {fields.length > 1 && (
                                <span
                                  role="button"
                                  tabIndex={0}
                                  aria-label={`Eliminar huésped ${index + 1}`}
                                  className="inline-flex items-center justify-center h-8 w-8 rounded-md text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 transition-colors cursor-pointer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    remove(index);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      remove(index);
                                    }
                                  }}
                                >
                                  <TrashIcon className="w-4 h-4" />
                                </span>
                              )}
                            </div>
                          </div>
                        }
                      >
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                          {/* Tipo de Documento */}
                          <div className="md:col-span-5 flex flex-col gap-1.5 min-w-0">
                            <label htmlFor={`tipoDocumentoId-${index}`} className={CHECKIN_LABEL_CLASS}>
                              <IdentificationIcon className="w-4 h-4 text-zinc-400 shrink-0" />
                              <span>
                                Tipo de documento <span className="text-rose-400">*</span>
                              </span>
                            </label>
                            <Controller
                              control={control}
                              name={`huespedes.${index}.tipoDocumentoId`}
                              render={({ field: { value, onChange } }) => (
                                <div className="relative grid grid-cols-1">
                                  <select
                                    id={`tipoDocumentoId-${index}`}
                                    className={CHECKIN_SELECT_CLASS}
                                    value={value || ""}
                                    onChange={onChange}
                                  >
                                    <option value="" disabled className="bg-zinc-900 text-zinc-400">
                                      Seleccione documento
                                    </option>
                                    {tiposDocumento.map((tipo) => (
                                      <option key={tipo.id} value={tipo.id} className="bg-zinc-900 text-zinc-100">
                                        {tipo.nombre}
                                      </option>
                                    ))}
                                  </select>
                                  <ChevronDownIcon
                                    aria-hidden="true"
                                    className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-zinc-400"
                                  />
                                </div>
                              )}
                            />
                          </div>

                          {/* Número de Documento + Search */}
                          <div className="md:col-span-7 flex flex-col gap-1.5 min-w-0">
                            <label htmlFor={`numeroDocumento-${index}`} className={CHECKIN_LABEL_CLASS}>
                              <UserIcon className="w-4 h-4 text-zinc-400 shrink-0" />
                              <span>
                                Número de documento <span className="text-rose-400">*</span>
                              </span>
                            </label>
                            <div className="flex items-stretch min-w-0">
                              <Controller
                                control={control}
                                name={`huespedes.${index}.numeroDocumento`}
                                render={({ field: { value, onChange } }) => (
                                  <input
                                    id={`numeroDocumento-${index}`}
                                    type="text"
                                    placeholder="Ej: 70654321"
                                    className="h-10 flex-1 min-w-0 rounded-l-lg border border-r-0 border-zinc-700 bg-zinc-900 px-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-zinc-300 transition-colors tabular-nums"
                                    value={value || ""}
                                    onChange={(e) => {
                                      const tipoDoc = watch(`huespedes.${index}.tipoDocumentoId`);
                                      if (!tipoDoc) {
                                        addToast({
                                          title: "Atención",
                                          description: "Seleccione un tipo de documento primero.",
                                          color: "warning",
                                        });
                                      }
                                      onChange(e.target.value);
                                    }}
                                  />
                                )}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const tipo = watch(`huespedes.${index}.tipoDocumentoId`);
                                  const num = watch(`huespedes.${index}.numeroDocumento`);
                                  searchDocument(index, tipo, num);
                                }}
                                className="h-10 inline-flex items-center justify-center gap-1.5 rounded-r-lg border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-600 text-zinc-100 px-3.5 text-[13px] font-medium transition-colors cursor-pointer shrink-0"
                                title="Buscar datos del documento"
                              >
                                <MagnifyingGlassIcon className="w-4 h-4 text-zinc-300" />
                                <span className="hidden sm:inline">Buscar</span>
                              </button>
                            </div>
                          </div>

                          {/* Nombre Completo */}
                          <div className="md:col-span-12 flex flex-col gap-1.5 min-w-0">
                            <label htmlFor={`nombreCompleto-${index}`} className={CHECKIN_LABEL_CLASS}>
                              <UserIcon className="w-4 h-4 text-zinc-400 shrink-0" />
                              <span>
                                Nombre completo <span className="text-rose-400">*</span>
                              </span>
                            </label>
                            <Controller
                              control={control}
                              name={`huespedes.${index}.nombreCompleto`}
                              render={({ field: { value, onChange } }) => (
                                <input
                                  id={`nombreCompleto-${index}`}
                                  type="text"
                                  placeholder="Nombres y apellidos del huésped"
                                  className={INPUT_CLASS}
                                  value={value ?? ""}
                                  onChange={onChange}
                                />
                              )}
                            />
                          </div>

                          {/* Edad */}
                          <div className="md:col-span-6 flex flex-col gap-1.5 min-w-0">
                            <label htmlFor={`edad-${index}`} className={CHECKIN_LABEL_CLASS}>
                              <CalendarIcon className="w-4 h-4 text-zinc-400 shrink-0" />
                              <span>
                                Edad <span className="text-rose-400">*</span>
                              </span>
                            </label>
                            <Controller
                              control={control}
                              name={`huespedes.${index}.edad`}
                              render={({ field: { value, onChange } }) => (
                                <input
                                  id={`edad-${index}`}
                                  type="number"
                                  min={0}
                                  max={120}
                                  placeholder="Ej: 30"
                                  className={cn(
                                    INPUT_CLASS,
                                    "tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                  )}
                                  value={value ?? ""}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    onChange(val === "" ? undefined : Number(val));
                                  }}
                                />
                              )}
                            />
                          </div>

                          {/* Género */}
                          <div className="md:col-span-6 flex flex-col gap-1.5 min-w-0">
                            <label htmlFor={`genero-${index}`} className={CHECKIN_LABEL_CLASS}>
                              <UsersIcon className="w-4 h-4 text-zinc-400 shrink-0" />
                              <span>
                                Género <span className="text-rose-400">*</span>
                              </span>
                            </label>
                            <Controller
                              control={control}
                              name={`huespedes.${index}.genero`}
                              render={({ field: { value, onChange } }) => (
                                <div className="relative grid grid-cols-1">
                                  <select
                                    id={`genero-${index}`}
                                    className={CHECKIN_SELECT_CLASS}
                                    value={value || ""}
                                    onChange={onChange}
                                  >
                                    <option value="" disabled className="bg-zinc-900 text-zinc-400">
                                      Seleccione género
                                    </option>
                                    <option value="M" className="bg-zinc-900 text-zinc-100">
                                      M - Masculino
                                    </option>
                                    <option value="F" className="bg-zinc-900 text-zinc-100">
                                      F - Femenino
                                    </option>
                                  </select>
                                  <ChevronDownIcon
                                    aria-hidden="true"
                                    className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-zinc-400"
                                  />
                                </div>
                              )}
                            />
                          </div>

                          {/* Dirección */}
                          <div className="md:col-span-6 flex flex-col gap-1.5 min-w-0">
                            <label htmlFor={`direccion-${index}`} className={CHECKIN_LABEL_CLASS}>
                              <HomeIcon className="w-4 h-4 text-zinc-400 shrink-0" />
                              <span>Dirección</span>
                            </label>
                            <Controller
                              control={control}
                              name={`huespedes.${index}.direccion`}
                              render={({ field: { value, onChange } }) => (
                                <input
                                  id={`direccion-${index}`}
                                  type="text"
                                  placeholder="Av. Principal 123"
                                  className={INPUT_CLASS}
                                  value={value ?? ""}
                                  onChange={onChange}
                                />
                              )}
                            />
                          </div>

                          {/* Teléfono */}
                          <div className="md:col-span-6 flex flex-col gap-1.5 min-w-0">
                            <label htmlFor={`telefono-${index}`} className={CHECKIN_LABEL_CLASS}>
                              <PhoneIcon className="w-4 h-4 text-zinc-400 shrink-0" />
                              <span>
                                Teléfono <span className="text-rose-400">*</span>
                              </span>
                            </label>
                            <Controller
                              control={control}
                              name={`huespedes.${index}.telefono`}
                              render={({ field: { value, onChange } }) => (
                                <input
                                  id={`telefono-${index}`}
                                  type="tel"
                                  placeholder="912345678"
                                  className={cn(INPUT_CLASS, "tabular-nums")}
                                  value={value ?? ""}
                                  onChange={onChange}
                                />
                              )}
                            />
                          </div>
                        </div>
                      </AccordionItem>
                    );
                  })}
                </Accordion>

                {/* Add Guest Slot */}
                {fields.length < numHuespedesEsperados && (
                  <button
                    type="button"
                    onClick={onOpen}
                    className="h-11 w-full inline-flex items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-700 bg-zinc-900/40 hover:bg-zinc-900 hover:border-zinc-500 text-sm font-medium text-zinc-200 transition-colors cursor-pointer tabular-nums"
                  >
                    <UserPlusIcon className="w-4 h-4 text-zinc-400" />
                    <span>
                      Agregar huésped ({fields.length} de {numHuespedesEsperados})
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </>
    );
  }
);

CompanyInformationForm.displayName = "CompanyInformationForm";

export default CompanyInformationForm;
