"use client";

import React, { useState, useRef } from "react";
import { Accordion, AccordionItem, addToast, Button, Chip, Tooltip, useDisclosure } from "@heroui/react";
import { cn } from "@heroui/react";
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
  SparklesIcon,
  IdentificationIcon,
  CalendarIcon,
  QrCodeIcon,
  ArrowPathIcon,
  ClipboardDocumentCheckIcon,
  ClipboardDocumentIcon,
  ArrowTopRightOnSquareIcon,
  ArrowDownTrayIcon,
  ClockIcon,
  XMarkIcon,
  CheckIcon,
  EyeIcon,
  EyeSlashIcon,
} from "@heroicons/react/24/outline";
import { getInfoDocumento } from "@/server/actions/get-info-reservante";
import FormInfoNewHuesped from "./FormInfoNewHuesped";
import { generateTokenForRoom } from "@/server/actions/hospedaje/tokens-action";
import QRCode from "qrcode";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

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

const CompanyInformationForm = React.forwardRef<HTMLDivElement, CompanyInformationFormProps>(
  ({ className, tiposDocumento, paises, setLoading, roomId, ...props }, ref) => {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const { watch, control, setValue } = useFormContext();

    const [qrList, setQrList] = useState<QrPassengerItem[]>([]);
    const [isGeneratingQr, setIsGeneratingQr] = useState(false);
    const [showQrSection, setShowQrSection] = useState(false);
    const [copiedPerson, setCopiedPerson] = useState<number | null>(null);
    const [activeToken, setActiveToken] = useState<string | null>(null);
    const qrContainerRef = useRef<HTMLDivElement>(null);

    const { fields, append, remove } = useFieldArray({
      name: "huespedes",
    });

    const numHuespedesEsperados = Number(watch("numHuespedes")) || 1;

    // Advanced GSAP Entrance Animation for QR Bento Cards
    useGSAP(
      () => {
        if (showQrSection && qrList.length > 0 && qrContainerRef.current) {
          gsap.fromTo(
            qrContainerRef.current.querySelectorAll(".qr-passenger-card"),
            {
              opacity: 0,
              y: 28,
              scale: 0.95,
            },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.55,
              stagger: 0.08,
              ease: "power3.out",
            }
          );
        }
      },
      { dependencies: [showQrSection, qrList] }
    );

    // Dynamic QR generation function for all passengers
    const generateDynamicQrs = async (newToken: string, totalPersonas: number, currentRoomId: string) => {
      const list: QrPassengerItem[] = [];
      const baseUrl = process.env.NEXT_PUBLIC_URL;

      for (let i = 1; i <= totalPersonas; i++) {
        const targetUrl = `${baseUrl}/registro/huesped?token=${encodeURIComponent(newToken)}&person=${i}&roomId=${encodeURIComponent(currentRoomId)}`;
        const qrDataUrl = await QRCode.toDataURL(targetUrl, {
          width: 320,
          margin: 2,
          color: {
            dark: "#090d16",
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

    // Handler for button "Hospedar mediante qr"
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

        await generateDynamicQrs(res.newToken, totalPasajeros, currentRoomId);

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

        <div className="flex flex-col gap-6 text-left max-w-4xl mx-auto w-full">
          {/* Header Section with Hospedar Mediante QR CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl backdrop-blur-md relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-2.5">
                <UsersIcon className="w-7 h-7 text-blue-400" />
                <h1 className="text-xl sm:text-2xl font-bold bg-linear-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                  Información del Huésped(es)
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
                Complete los datos obligatorios o habilite el auto-registro instantáneo para cada pasajero mediante código QR.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-center flex-wrap relative z-10">
              <Button
                type="button"
                isLoading={isGeneratingQr}
                onPress={handleHospedarMedianteQr}
                className="font-semibold rounded-xl bg-linear-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-500/25 px-4 py-2.5 text-xs sm:text-sm border border-indigo-400/30 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                startContent={!isGeneratingQr && <QrCodeIcon className="w-5 h-5 text-indigo-100" />}
              >
                Hospedar mediante qr
              </Button>
              {/* {qrList.length > 0 && (
                <Tooltip content={showQrSection ? "Ocultar sección de códigos QR" : "Mostrar sección de códigos QR"}>
                  <Button
                    type="button"
                    variant="flat"
                    onPress={() => setShowQrSection((prev) => !prev)}
                    className={cn(
                      "font-semibold rounded-xl text-xs sm:text-sm border transition-all cursor-pointer px-3.5 py-2.5",
                      showQrSection
                        ? "bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700"
                        : "bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border-indigo-500/40 shadow-md shadow-indigo-500/10"
                    )}
                    startContent={
                      showQrSection ? (
                        <EyeSlashIcon className="w-4 h-4 text-slate-400" />
                      ) : (
                        <EyeIcon className="w-4 h-4 text-indigo-400" />
                      )
                    }
                  >
                    {showQrSection ? "Ocultar QR" : "Mostrar QR"}
                  </Button>
                </Tooltip>
              )} */}
              <Chip color="primary" variant="shadow" className="font-semibold text-xs py-1">
                {fields.length} / {numHuespedesEsperados} {fields.length === 1 ? "Huésped" : "Huéspedes"}
              </Chip>
            </div>
          </div>

          {/* Dynamic QR Passenger Hub Section */}
          {qrList.length > 0 && (
            <div
              ref={qrContainerRef}
              className={cn(
                "w-full bg-slate-900/90 border border-indigo-500/30 rounded-2xl shadow-2xl backdrop-blur-xl relative overflow-hidden transition-all duration-300",
                showQrSection ? "p-6" : "p-4 sm:p-5"
              )}
            >
              <div className="absolute top-0 right-0 w-80 h-80 bg-linear-to-bl from-indigo-500/10 via-purple-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

              {/* QR Section Top Bar */}
              <div
                className={cn(
                  "flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10 transition-all duration-300",
                  showQrSection ? "pb-5 mb-5 border-b border-slate-800/90" : "pb-0 mb-0"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-inner shrink-0">
                    <QrCodeIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base sm:text-lg font-bold text-slate-100 tracking-tight">
                        Auto-Registro por Código QR
                      </h2>
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                      {!showQrSection && (
                        <Chip size="sm" variant="flat" color="warning" className="text-[10px] h-5 font-semibold">
                          Oculto ({qrList.length} {qrList.length === 1 ? "QR" : "QRs"})
                        </Chip>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      {showQrSection
                        ? "Escanee o comparta el QR correspondiente a cada pasajero para que ingrese sus datos personales."
                        : `Sección oculta (${qrList.length} ${qrList.length === 1 ? "código disponible" : "códigos disponibles"}). Haga clic para desplegar los códigos QR.`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/70 border border-slate-800 text-[11px] text-slate-300 font-medium">
                    <ClockIcon className="w-3.5 h-3.5 text-amber-400" />
                    <span>Vigencia: 30 min</span>
                  </div>

                  <Tooltip content="Regenerar códigos QR">
                    <Button
                      isIconOnly
                      size="sm"
                      variant="flat"
                      isLoading={isGeneratingQr}
                      onPress={handleHospedarMedianteQr}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg"
                      aria-label="Regenerar QR"
                    >
                      <ArrowPathIcon className="w-4 h-4" />
                    </Button>
                  </Tooltip>

                  <Tooltip content={showQrSection ? "Ocultar sección de códigos QR" : "Mostrar sección de códigos QR"}>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="flat"
                      onPress={() => setShowQrSection((prev) => !prev)}
                      className={cn(
                        "rounded-lg border transition-colors cursor-pointer",
                        showQrSection
                          ? "bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border-slate-700"
                          : "bg-indigo-600/25 hover:bg-indigo-600/35 text-indigo-300 border-indigo-500/40 shadow-sm"
                      )}
                      aria-label={showQrSection ? "Ocultar sección de códigos QR" : "Mostrar sección de códigos QR"}
                    >
                      {showQrSection ? (
                        <EyeSlashIcon className="w-4 h-4" />
                      ) : (
                        <EyeIcon className="w-4 h-4" />
                      )}
                    </Button>
                  </Tooltip>
                </div>
              </div>

              {/* Bento Grid: 1 QR Card per Passenger */}
              {showQrSection && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 grid-flow-dense relative z-10">
                  {qrList.map((item) => {
                    const isCopied = copiedPerson === item.person;

                    return (
                      <div
                        key={item.person}
                        className="qr-passenger-card group relative flex flex-col items-center bg-slate-950/80 border border-slate-800/90 hover:border-indigo-500/50 rounded-2xl p-5 shadow-lg transition-all duration-300 hover:shadow-indigo-500/10 overflow-hidden"
                      >
                        {/* Top Header of Card */}
                        <div className="flex items-center justify-between w-full mb-3.5">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-md bg-indigo-500/20 text-indigo-300 text-xs font-bold flex items-center justify-center border border-indigo-500/30">
                              #{item.person}
                            </span>
                            <h3 className="text-sm font-bold text-slate-100 tracking-wide">
                              {item.title}
                            </h3>
                          </div>
                          <Chip
                            size="sm"
                            variant="flat"
                            color={item.person === 1 ? "primary" : "secondary"}
                            className="text-[10px] font-semibold h-5"
                          >
                            {item.role}
                          </Chip>
                        </div>

                        {/* Optical QR Container for 100% Camera Readability */}
                        <div className="relative p-3 bg-white rounded-xl shadow-md transition-transform duration-500 group-hover:scale-105 my-1">
                          <img
                            src={item.qrDataUrl}
                            alt={item.title}
                            className="w-44 h-44 sm:w-48 sm:h-48 object-contain rounded-lg"
                          />
                        </div>

                        {/* URL Snippet */}
                        <div className="mt-3.5 w-full">
                          <div className="px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800/80 text-[10px] text-slate-400 font-mono truncate text-center select-all">
                            {item.url}
                          </div>
                        </div>

                        {/* Quick Action Toolbar */}
                        <div className="grid grid-cols-3 gap-2 w-full mt-3.5 pt-3 border-t border-slate-800/80">
                          <Button
                            size="sm"
                            variant="flat"
                            onPress={() => copyToClipboard(item.url, item.person)}
                            className={cn(
                              "text-xs font-semibold rounded-lg transition-all",
                              isCopied
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                : "bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80"
                            )}
                            startContent={
                              isCopied ? (
                                <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <ClipboardDocumentIcon className="w-3.5 h-3.5 text-slate-400" />
                              )
                            }
                          >
                            {isCopied ? "Listo" : "Copiar"}
                          </Button>

                          <Button
                            as="a"
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            size="sm"
                            variant="flat"
                            className="text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 transition-all"
                            startContent={<ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 text-slate-400" />}
                          >
                            Abrir
                          </Button>

                          <Button
                            size="sm"
                            variant="flat"
                            onPress={() => downloadQr(item.qrDataUrl, item.title)}
                            className="text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 transition-all"
                            startContent={<ArrowDownTrayIcon className="w-3.5 h-3.5 text-slate-400" />}
                          >
                            Guardar
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div ref={ref} className={cn("w-full", className)} {...props}>
            <div className="flex flex-col gap-4 bg-slate-900/80 border border-slate-800/80 p-5 rounded-2xl shadow-2xl backdrop-blur-md">
              <Accordion
                keepContentMounted
                aria-label="Información de huéspedes"
                defaultExpandedKeys={fields.map((_, i) => String(i))}
                selectionMode="multiple"
                showDivider={false}
                className="gap-3 flex flex-col px-0"
              >
                {fields.map((fieldItem, index) => {
                  const guestNombre = watch(`huespedes.${index}.nombreCompleto`);
                  const guestDoc = watch(`huespedes.${index}.numeroDocumento`);

                  return (
                    <AccordionItem
                      key={fieldItem.id || index}
                      aria-label={`Huésped ${index + 1}`}
                      classNames={{
                        base: "bg-slate-950/80 border border-slate-800/90 rounded-xl overflow-hidden shadow-md transition-all hover:border-slate-700",
                        heading: "px-4 py-3 bg-slate-900/60 border-b border-slate-800/60",
                        title: "text-sm font-semibold text-slate-200",
                        indicator: "text-slate-300",
                        content: "p-5 bg-slate-950/50",
                      }}
                      title={
                        <div className="flex items-center justify-between w-full pr-2">
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                              #{index + 1}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-100">
                                {guestNombre ? guestNombre : `Huésped ${index + 1}`}
                              </span>
                              {guestDoc && (
                                <span className="text-[11px] text-slate-400 font-normal">
                                  Doc: {guestDoc}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Chip size="sm" variant="dot" color={index === 0 ? "primary" : "secondary"}>
                              {index === 0 ? "Titular" : "Acompañante"}
                            </Chip>
                            {fields.length > 1 && (
                              <span
                                role="button"
                                tabIndex={0}
                                aria-label={`Eliminar huésped ${index + 1}`}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-lg text-danger opacity-80 hover:opacity-100 hover:bg-danger/10 transition-colors cursor-pointer"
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
                        <div className="md:col-span-5 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <IdentificationIcon className="w-4 h-4 text-blue-400" />
                            Tipo de Documento <span className="text-rose-400">*</span>
                          </label>
                          <Controller
                            control={control}
                            name={`huespedes.${index}.tipoDocumentoId`}
                            render={({ field: { value, onChange } }) => (
                              <div className="relative grid grid-cols-1">
                                <select
                                  id={`tipoDocumentoId-${index}`}
                                  className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3.5 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                  value={value || ""}
                                  onChange={onChange}
                                >
                                  <option value="" disabled className="bg-slate-900 text-slate-400">
                                    Seleccione documento...
                                  </option>
                                  {tiposDocumento.map((tipo) => (
                                    <option key={tipo.id} value={tipo.id} className="bg-slate-900 text-slate-100">
                                      {tipo.nombre}
                                    </option>
                                  ))}
                                </select>
                                <ChevronDownIcon
                                  aria-hidden="true"
                                  className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-slate-400"
                                />
                              </div>
                            )}
                          />
                        </div>

                        {/* Número de Documento + Search */}
                        <div className="md:col-span-7 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <UserIcon className="w-4 h-4 text-indigo-400" />
                            Número de Documento <span className="text-rose-400">*</span>
                          </label>
                          <div className="flex items-center">
                            <Controller
                              control={control}
                              name={`huespedes.${index}.numeroDocumento`}
                              render={({ field: { value, onChange } }) => (
                                <div className="relative grow">
                                  <input
                                    id={`numeroDocumento-${index}`}
                                    type="text"
                                    placeholder="Ej: 70654321"
                                    className="w-full rounded-l-xl bg-slate-900 border border-r-0 border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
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
                                </div>
                              )}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const tipo = watch(`huespedes.${index}.tipoDocumentoId`);
                                const num = watch(`huespedes.${index}.numeroDocumento`);
                                searchDocument(index, tipo, num);
                              }}
                              className="flex items-center justify-center gap-1.5 rounded-r-xl bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 text-sm font-semibold border border-blue-600 hover:border-blue-500 transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
                              title="Buscar datos del documento"
                            >
                              <MagnifyingGlassIcon className="w-4 h-4" />
                              <span className="hidden sm:inline text-xs">Buscar</span>
                            </button>
                          </div>
                        </div>

                        {/* Nombre Completo */}
                        <div className="md:col-span-12 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <UserIcon className="w-4 h-4 text-purple-400" />
                            Nombre Completo <span className="text-rose-400">*</span>
                          </label>
                          <Controller
                            control={control}
                            name={`huespedes.${index}.nombreCompleto`}
                            render={({ field: { value, onChange } }) => (
                              <input
                                id={`nombreCompleto-${index}`}
                                type="text"
                                placeholder="Nombres y Apellidos del huésped"
                                className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                value={value ?? ""}
                                onChange={onChange}
                              />
                            )}
                          />
                        </div>

                        {/* Edad (Input) */}
                        <div className="md:col-span-6 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <CalendarIcon className="w-4 h-4 text-amber-400" />
                            Edad <span className="text-rose-400">*</span>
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
                                className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                value={value ?? ""}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  onChange(val === "" ? undefined : Number(val));
                                }}
                              />
                            )}
                          />
                        </div>

                        {/* Género (Select: M y F únicamente) */}
                        <div className="md:col-span-6 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <SparklesIcon className="w-4 h-4 text-emerald-400" />
                            Género <span className="text-rose-400">*</span>
                          </label>
                          <Controller
                            control={control}
                            name={`huespedes.${index}.genero`}
                            render={({ field: { value, onChange } }) => (
                              <div className="relative grid grid-cols-1">
                                <select
                                  id={`genero-${index}`}
                                  className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3.5 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                  value={value || ""}
                                  onChange={onChange}
                                >
                                  <option value="" disabled className="bg-slate-900 text-slate-400">
                                    Seleccione género...
                                  </option>
                                  <option value="M" className="bg-slate-900 text-slate-100">
                                    M - Masculino
                                  </option>
                                  <option value="F" className="bg-slate-900 text-slate-100">
                                    F - Femenino
                                  </option>
                                </select>
                                <ChevronDownIcon
                                  aria-hidden="true"
                                  className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-slate-400"
                                />
                              </div>
                            )}
                          />
                        </div>

                        {/* Dirección */}
                        <div className="md:col-span-6 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <HomeIcon className="w-4 h-4 text-teal-400" />
                            Dirección
                          </label>
                          <Controller
                            control={control}
                            name={`huespedes.${index}.direccion`}
                            render={({ field: { value, onChange } }) => (
                              <input
                                id={`direccion-${index}`}
                                type="text"
                                placeholder="Av. Principal 123"
                                className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                value={value ?? ""}
                                onChange={onChange}
                              />
                            )}
                          />
                        </div>

                        {/* Teléfono */}
                        <div className="md:col-span-6 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <PhoneIcon className="w-4 h-4 text-cyan-400" />
                            Teléfono <span className="text-rose-400">*</span>
                          </label>
                          <Controller
                            control={control}
                            name={`huespedes.${index}.telefono`}
                            render={({ field: { value, onChange } }) => (
                              <input
                                id={`telefono-${index}`}
                                type="tel"
                                placeholder="912345678"
                                className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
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

              {/* Botón para agregar huésped adicional */}
              {fields.length < numHuespedesEsperados && (
                <Button
                  color="primary"
                  variant="flat"
                  startContent={<UserPlusIcon className="w-5 h-5" />}
                  className="mt-2 w-full font-semibold rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 py-6"
                  onPress={() => onOpen()}
                >
                  Agregar Huésped ({fields.length} de {numHuespedesEsperados})
                </Button>
              )}
            </div>
          </div>
        </div>
      </>
    );
  }
);

CompanyInformationForm.displayName = "CompanyInformationForm";

export default CompanyInformationForm;
