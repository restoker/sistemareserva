"use client";

import React, { useState } from "react";
import {
  Accordion,
  AccordionItem,
  addToast,
  Modal,
  ModalBody,
  ModalContent,
  Spinner,
  Tooltip,
  useDisclosure,
  cn,
} from "@heroui/react";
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
  CHECKIN_LIGHT_LABEL_CLASS,
  CHECKIN_LIGHT_SELECT_CLASS,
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
  "h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 outline-none hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 transition-colors";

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

    const generateDynamicQrs = async (newToken: string, totalPersonas: number, currentRoomId: string) => {
      const list: QrPassengerItem[] = [];
      const baseUrl = process.env.NEXT_PUBLIC_URL;

      for (let i = 1; i <= totalPersonas; i++) {
        const targetUrl = `${baseUrl}/registro/huesped?token=${encodeURIComponent(newToken)}&person=${i}&roomId=${encodeURIComponent(currentRoomId)}`;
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

    const handleHospedarMedianteQr = async () => {
      if (isGeneratingQr) return;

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

        await generateDynamicQrs(res.newToken, totalPasajeros, currentRoomId);

        addToast({
          title: "Códigos QR generados",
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
        <Modal
          isOpen={isGeneratingQr}
          isDismissable={false}
          isKeyboardDismissDisabled
          hideCloseButton
          placement="center"
          backdrop="opaque"
          size="sm"
          aria-label="Generando token de acceso"
          classNames={{
            backdrop: "bg-zinc-950/35",
            base: "rounded-lg border border-zinc-200 bg-white text-zinc-950 shadow-lg", // taste-skill-ignore
            body: "p-6",
          }}
        >
          <ModalContent>
            {() => (
              <ModalBody>
                <div
                  role="status"
                  aria-live="polite"
                  aria-busy="true"
                  className="flex items-center gap-4 select-none cursor-wait"
                >
                  <div
                    aria-hidden="true"
                    className="size-8 shrink-0 rounded-full border-2 border-zinc-200 border-t-zinc-900 animate-spin"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-950">
                      Generando token de acceso
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-600 leading-relaxed">
                      Preparando los códigos QR para el registro de pasajeros. Espere un momento.
                    </p>
                  </div>
                </div>
              </ModalBody>
            )}
          </ModalContent>
        </Modal>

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
            "relative w-full max-w-4xl mx-auto rounded-lg border border-zinc-200 bg-white text-zinc-950 text-left overflow-hidden",
            className
          )}
          {...props}
        >
          {/* Header */}
          <header className="border-b border-zinc-200 bg-zinc-50/70 px-5 py-4 sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
                    Registro de huéspedes
                  </h2>
                  <span
                    className={cn(
                      "rounded-md border px-2 py-0.5 text-xs font-medium tabular-nums",
                      isGuestCountComplete
                        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-zinc-200 bg-white text-zinc-700"
                    )}
                  >
                    {fields.length} de {numHuespedesEsperados}{" "}
                    {numHuespedesEsperados === 1 ? "huésped" : "huéspedes"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-zinc-600 leading-relaxed">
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
                  className="h-9 inline-flex items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3.5 text-xs sm:text-sm font-medium text-zinc-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGeneratingQr ? (
                    <Spinner size="sm" color="default" />
                  ) : (
                    <QrCodeIcon className="w-4 h-4 text-zinc-600 shrink-0" />
                  )}
                  <span>{qrList.length > 0 ? "Regenerar QR" : "Hospedar mediante QR"}</span>
                </button>

                {fields.length > 0 && fields.length < numHuespedesEsperados && (
                  <button
                    type="button"
                    onClick={onOpen}
                    className="h-9 inline-flex items-center justify-center gap-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 px-3.5 text-xs sm:text-sm font-medium text-white transition-colors cursor-pointer"
                  >
                    <UserPlusIcon className="w-4 h-4 shrink-0" />
                    <span>Agregar huésped</span>
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Main Body */}
          <div className="p-5 sm:p-6 space-y-5">
            {/* Dynamic QR Auto-Registration Panel */}
            {qrList.length > 0 && (
              <section
                aria-label="Códigos QR de auto-registro"
                className="rounded-lg border border-zinc-200 bg-zinc-50/70 overflow-hidden"
              >
                <div
                  className={cn(
                    "flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-white",
                    showQrSection && "border-b border-zinc-200"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <QrCodeIcon className="w-4 h-4 text-zinc-600 shrink-0" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-zinc-950">
                          Auto-registro por código QR
                        </h3>
                        <span className="inline-flex items-center gap-1 text-xs text-zinc-600">
                          <ClockIcon className="w-3.5 h-3.5 text-zinc-500" />
                          Vigencia: 30 min
                        </span>
                        {!showQrSection && (
                          <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs text-zinc-600 tabular-nums">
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
                        className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <ArrowPathIcon className={cn("w-4 h-4", isGeneratingQr && "animate-spin")} />
                      </button>
                    </Tooltip>

                    <button
                      type="button"
                      onClick={() => setShowQrSection((prev) => !prev)}
                      aria-label={showQrSection ? "Ocultar códigos QR" : "Mostrar códigos QR"}
                      className="h-8 inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 px-2.5 text-xs font-medium text-zinc-700 hover:text-zinc-950 transition-colors cursor-pointer"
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
                            className="flex flex-col rounded-lg border border-zinc-200 bg-white p-4 gap-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="text-sm font-semibold text-zinc-950 tabular-nums">
                                {item.title}
                              </h4>
                              <span
                                className={cn(
                                  "rounded-md px-2 py-0.5 text-xs font-medium border",
                                  item.person === 1
                                    ? "border-zinc-900 bg-zinc-900 text-white"
                                    : "border-zinc-200 bg-zinc-50 text-zinc-700"
                                )}
                              >
                                {item.role}
                              </span>
                            </div>

                            <div className="mx-auto rounded-md border border-zinc-200 bg-white p-2">
                              <img
                                src={item.qrDataUrl}
                                alt={`Código QR de ${item.title}`}
                                className="w-40 h-40 sm:w-44 sm:h-44 object-contain"
                              />
                            </div>

                            <div className="flex items-stretch min-w-0">
                              <div
                                title={item.url}
                                className="h-8 flex-1 min-w-0 rounded-l-md border border-r-0 border-zinc-300 bg-zinc-50 px-2.5 flex items-center text-xs text-zinc-600 select-all overflow-hidden"
                              >
                                <span className="truncate">{item.url}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(item.url, item.person)}
                                className={cn(
                                  "h-8 inline-flex items-center justify-center gap-1 rounded-r-md border px-2.5 text-xs font-medium transition-colors cursor-pointer shrink-0",
                                  isCopied
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                                    : "border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800"
                                )}
                              >
                                {isCopied ? (
                                  <>
                                    <CheckIcon className="w-3.5 h-3.5" />
                                    <span>Copiado</span>
                                  </>
                                ) : (
                                  <>
                                    <ClipboardDocumentIcon className="w-3.5 h-3.5 text-zinc-600" />
                                    <span>Copiar</span>
                                  </>
                                )}
                              </button>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noreferrer"
                                className="h-8 inline-flex items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-xs font-medium text-zinc-800 transition-colors"
                              >
                                <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 text-zinc-500" />
                                <span>Abrir</span>
                              </a>

                              <button
                                type="button"
                                onClick={() => downloadQr(item.qrDataUrl, item.title)}
                                className="h-8 inline-flex items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-xs font-medium text-zinc-800 transition-colors cursor-pointer"
                              >
                                <ArrowDownTrayIcon className="w-3.5 h-3.5 text-zinc-500" />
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
              <div className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70 px-5 py-8 flex flex-col items-center justify-center text-center gap-3">
                <UsersIcon className="w-6 h-6 text-zinc-500" />
                <div className="space-y-1 max-w-md">
                  <p className="text-sm font-medium text-zinc-950">
                    Aún no hay huéspedes registrados
                  </p>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    Registre los datos de {numHuespedesEsperados}{" "}
                    {numHuespedesEsperados === 1 ? "pasajero" : "pasajeros"} para habilitar el
                    siguiente paso, o genere códigos QR para auto-registro.
                  </p>
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={onOpen}
                    className="h-9 inline-flex items-center justify-center gap-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 px-4 text-xs sm:text-sm font-medium text-white transition-colors cursor-pointer"
                  >
                    <UserPlusIcon className="w-4 h-4" />
                    <span>Agregar primer huésped</span>
                  </button>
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
                          base: "rounded-lg border border-zinc-200 bg-white overflow-hidden transition-colors hover:border-zinc-300",
                          heading: "px-4 py-3 bg-zinc-50/70",
                          trigger: "py-0 cursor-pointer",
                          title: "text-sm font-medium text-zinc-950",
                          indicator: "text-zinc-500",
                          content: "px-4 pb-5 pt-4 border-t border-zinc-200 bg-white",
                        }}
                        title={
                          <div className="flex items-center justify-between gap-3 w-full pr-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-xs font-medium text-zinc-500 tabular-nums shrink-0">
                                {index + 1}.
                              </span>
                              <div className="flex flex-col min-w-0">
                                <span className="text-sm font-semibold text-zinc-950 truncate">
                                  {guestNombre ? guestNombre : `Huésped ${index + 1}`}
                                </span>
                                <span className="text-xs text-zinc-600 font-normal tabular-nums truncate">
                                  {guestDoc ? `Doc. ${guestDoc}` : "Sin documento registrado"}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={cn(
                                  "hidden sm:inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
                                  isGuestComplete
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                                    : "border-zinc-200 bg-white text-zinc-600"
                                )}
                              >
                                {isGuestComplete ? "Completo" : "Pendiente"}
                              </span>

                              <span
                                className={cn(
                                  "rounded-md border px-2 py-0.5 text-xs font-medium",
                                  index === 0
                                    ? "border-zinc-900 bg-zinc-900 text-white"
                                    : "border-zinc-200 bg-white text-zinc-700"
                                )}
                              >
                                {index === 0 ? "Titular" : "Acompañante"}
                              </span>

                              {fields.length > 1 && (
                                <span
                                  role="button"
                                  tabIndex={0}
                                  aria-label={`Eliminar huésped ${index + 1}`}
                                  className="inline-flex items-center justify-center h-8 w-8 rounded-md text-zinc-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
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
                            <label htmlFor={`tipoDocumentoId-${index}`} className={CHECKIN_LIGHT_LABEL_CLASS}>
                              <IdentificationIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                              <span>
                                Tipo de documento <span className="text-rose-700">*</span>
                              </span>
                            </label>
                            <Controller
                              control={control}
                              name={`huespedes.${index}.tipoDocumentoId`}
                              render={({ field: { value, onChange } }) => (
                                <div className="relative grid grid-cols-1">
                                  <select
                                    id={`tipoDocumentoId-${index}`}
                                    className={CHECKIN_LIGHT_SELECT_CLASS}
                                    value={value || ""}
                                    onChange={onChange}
                                  >
                                    <option value="" disabled>
                                      Seleccione documento
                                    </option>
                                    {tiposDocumento.map((tipo) => (
                                      <option key={tipo.id} value={tipo.id}>
                                        {tipo.nombre}
                                      </option>
                                    ))}
                                  </select>
                                  <ChevronDownIcon
                                    aria-hidden="true"
                                    className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-zinc-500"
                                  />
                                </div>
                              )}
                            />
                          </div>

                          {/* Número de Documento + Search */}
                          <div className="md:col-span-7 flex flex-col gap-1.5 min-w-0">
                            <label htmlFor={`numeroDocumento-${index}`} className={CHECKIN_LIGHT_LABEL_CLASS}>
                              <UserIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                              <span>
                                Número de documento <span className="text-rose-700">*</span>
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
                                    className="h-10 flex-1 min-w-0 rounded-l-md border border-r-0 border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 outline-none hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:z-10 transition-colors tabular-nums"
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
                                className="h-10 inline-flex items-center justify-center gap-1.5 rounded-r-md border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-400 text-zinc-800 px-3.5 text-xs font-medium transition-colors cursor-pointer shrink-0"
                                title="Buscar datos del documento"
                              >
                                <MagnifyingGlassIcon className="w-4 h-4 text-zinc-600" />
                                <span className="hidden sm:inline">Buscar</span>
                              </button>
                            </div>
                          </div>

                          {/* Nombre Completo */}
                          <div className="md:col-span-12 flex flex-col gap-1.5 min-w-0">
                            <label htmlFor={`nombreCompleto-${index}`} className={CHECKIN_LIGHT_LABEL_CLASS}>
                              <UserIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                              <span>
                                Nombre completo <span className="text-rose-700">*</span>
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
                            <label htmlFor={`edad-${index}`} className={CHECKIN_LIGHT_LABEL_CLASS}>
                              <CalendarIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                              <span>
                                Edad <span className="text-rose-700">*</span>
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
                            <label htmlFor={`genero-${index}`} className={CHECKIN_LIGHT_LABEL_CLASS}>
                              <UsersIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                              <span>
                                Género <span className="text-rose-700">*</span>
                              </span>
                            </label>
                            <Controller
                              control={control}
                              name={`huespedes.${index}.genero`}
                              render={({ field: { value, onChange } }) => (
                                <div className="relative grid grid-cols-1">
                                  <select
                                    id={`genero-${index}`}
                                    className={CHECKIN_LIGHT_SELECT_CLASS}
                                    value={value || ""}
                                    onChange={onChange}
                                  >
                                    <option value="" disabled>
                                      Seleccione género
                                    </option>
                                    <option value="M">M - Masculino</option>
                                    <option value="F">F - Femenino</option>
                                  </select>
                                  <ChevronDownIcon
                                    aria-hidden="true"
                                    className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-zinc-500"
                                  />
                                </div>
                              )}
                            />
                          </div>

                          {/* Dirección */}
                          <div className="md:col-span-6 flex flex-col gap-1.5 min-w-0">
                            <label htmlFor={`direccion-${index}`} className={CHECKIN_LIGHT_LABEL_CLASS}>
                              <HomeIcon className="w-4 h-4 text-zinc-500 shrink-0" />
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
                            <label htmlFor={`telefono-${index}`} className={CHECKIN_LIGHT_LABEL_CLASS}>
                              <PhoneIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                              <span>
                                Teléfono <span className="text-rose-700">*</span>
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
                    className="h-10 w-full inline-flex items-center justify-center gap-2 rounded-md border border-dashed border-zinc-300 bg-zinc-50/70 hover:bg-zinc-100 hover:border-zinc-400 text-sm font-medium text-zinc-800 transition-colors cursor-pointer tabular-nums"
                  >
                    <UserPlusIcon className="w-4 h-4 text-zinc-600" />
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
