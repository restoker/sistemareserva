"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    PrinterIcon,
    ArrowLeftIcon,
    ArrowDownTrayIcon,
    DocumentTextIcon,
    UserIcon,
} from "@heroicons/react/24/outline";
import {
    GuestCardData,
    generateTarjetaPdfBase64,
    printTarjetaPdf,
} from "./tarjetaRegistroPdf";
import { Pais, TipoPago } from "@/interfaces";
import { getNationality as resolveNationality } from "@/lib/nacionalidades";
import formatPrice from "@/lib/format-price";

export interface Guest {
    id?: number | string;
    edad: number | null;
    genero: "M" | "F" | "O" | null;
    nombreCompleto?: string | null;
    numeroDocumento?: string | null;
    direccion?: string | null;
    ciudad?: string | null;
    procedencia?: string | null;
    destino?: string | null;
    telefono?: string | null;
    email?: string | null;
    pais?: string | null;
    tipoDocumentoId?: string | null;
    tipoDocumento?: {
        id?: string | null;
        nombre?: string | null;
    } | null;
    facurarNumeroDocumento?: string | null;
    facurarRazonSocial?: string | null;
    facurarDireccion?: string | null;
    facurarEmail?: string | null;
    facurarTelefono?: string | null;
    firma?: string | null;
    firmaRecepcionista?: string | null;
    documentoEscaneado?: string | null;
    [key: string]: unknown;
}

export interface Hospedaje {
    id?: string;
    fechaEntrada?: Date | string | null;
    fechaSalida?: Date | string | null;
    precioAcordado?: number | string | null;
    tipoPagoId?: string | null;
    habitacion?: {
        numero?: number | string | null;
        tipoHabitacion?: {
            nombre?: string | null;
        } | null;
    } | null;
    huespedes?: Guest[] | null;
    [key: string]: unknown;
}

export interface Empresa {
    nombre?: string | null;
    razonSocial?: string | null;
    slogan?: string | null;
    direccion?: string | null;
    telefono?: string | null;
    celular?: string | null;
    email?: string | null;
    ruc?: string | null;
    logo?: string | null;
}

export interface TipoDocumentoOption {
    id: string;
    nombre: string;
}

interface TarjetaHuespedProps {
    hospedaje: Hospedaje | null;
    empresa: Empresa | null;
    roomId?: string;
    roomNumber?: string | number | null;
    paises: Pais[] | null;
    tipoPagos?: TipoPago[] | null;
    tiposDocumento?: TipoDocumentoOption[] | null;
}

const SEXO_LABELS: Record<string, string> = {
    M: "Masculino",
    F: "Femenino",
    O: "Otro",
};

const MOTIVO_LABELS: Record<string, string> = {
    turismo: "Turismo",
    negocios: "Negocios",
    otros: "Otros",
};

const MISSING_VALUE = "-";

const formatTipoDocumentoLabel = (rawName?: string | null): string => {
    const trimmed = (rawName ?? "").trim();
    if (!trimmed) return "";

    const normalized = trimmed
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    if (normalized === "dni" || normalized === "d.n.i." || normalized.includes("documento nacional")) {
        return "DNI";
    }
    if (normalized === "ruc" || normalized === "r.u.c.") {
        return "RUC";
    }
    if (normalized.includes("pasaporte") || normalized.includes("passport")) {
        return "Pasaporte";
    }
    if (
        normalized === "ce" ||
        normalized === "c.e." ||
        normalized.includes("extrang") ||
        normalized.includes("extranj")
    ) {
        return "Carnet de Extranjería";
    }

    return trimmed;
};

export default function TarjetaHuesped({
    hospedaje,
    empresa,
    roomId,
    roomNumber,
    paises,
    tipoPagos,
    tiposDocumento,
}: TarjetaHuespedProps) {
    const guests =
        hospedaje?.huespedes && hospedaje.huespedes.length > 0
            ? hospedaje.huespedes
            : [
                {
                    id: "guest-default",
                    edad: null,
                    genero: "M" as const,
                    nombreCompleto: "Huésped General",
                    numeroDocumento: "",
                    direccion: "",
                    telefono: "",
                    pais: "Perú",
                },
            ];

    const [selectedGuestIndex, setSelectedGuestIndex] = useState<number>(0);
    const currentGuest = guests[selectedGuestIndex] || guests[0];

    const [formDataMap, setFormDataMap] = useState<Record<string, GuestCardData>>({});
    const [pdfBase64, setPdfBase64] = useState<string>("");
    const [loadingPdf, setLoadingPdf] = useState<boolean>(true);

    const guestKey =
        currentGuest?.id != null ? String(currentGuest.id) : `guest-${selectedGuestIndex}`;

    const getNombrePais = (abreviatura?: string | null): string => {
        if (!abreviatura) return "";
        const paisEncontrado = paises?.find(
            (p) =>
                p.id.trim().toLowerCase() === abreviatura.trim().toLowerCase() ||
                p.nombre.trim().toLowerCase() === abreviatura.trim().toLowerCase()
        );
        return paisEncontrado ? paisEncontrado.nombre : abreviatura;
    };

    const resolveTipoDocumentoNombre = (guest: Guest): string => {
        const directName = guest.tipoDocumento?.nombre?.trim();
        if (directName) {
            return formatTipoDocumentoLabel(directName);
        }

        const docId = guest.tipoDocumentoId?.trim();
        if (docId && tiposDocumento && tiposDocumento.length > 0) {
            const matched = tiposDocumento.find(
                (t) => t.id.trim().toLowerCase() === docId.toLowerCase()
            );
            if (matched?.nombre) {
                return formatTipoDocumentoLabel(matched.nombre);
            }
        }

        return "";
    };

    const getInitialGuestData = (guest: Guest, index: number): GuestCardData => {
        const docTipoName = resolveTipoDocumentoNombre(guest);
        const habNumero = roomNumber || hospedaje?.habitacion?.numero || "";
        const habTipo = hospedaje?.habitacion?.tipoHabitacion?.nombre || "";
        const formattedEdad = guest.edad != null ? String(guest.edad) : "";
        const paisNombre = getNombrePais(guest.pais);
        const defaultGentilicio = guest.genero === "F" ? "Peruana" : "Peruano";
        const nacionalidad = resolveNationality(guest.pais, guest.genero) || defaultGentilicio;

        const matchingTipoPago = tipoPagos?.find((t) => t.id === hospedaje?.tipoPagoId);
        const defaultTipoPago =
            matchingTipoPago ||
            tipoPagos?.find((t) => t.nombre.toLowerCase().includes("efectivo")) ||
            tipoPagos?.[0];
        const initialFormaPagoId = defaultTipoPago ? defaultTipoPago.id : "efectivo";
        const initialFormaPagoNombre = defaultTipoPago ? defaultTipoPago.nombre : "Efectivo";

        return {
            nombreCompleto: guest.nombreCompleto || "",
            numeroDocumento: guest.numeroDocumento || "",
            tipoDocumentoNombre: docTipoName,
            direccion: guest.direccion || "",
            telefono: guest.telefono || "",
            email: guest.email || "",
            pais: paisNombre || guest.pais || "Perú",
            ciudad: "Cusco",
            edad: formattedEdad,
            sexo: guest.genero || "M",
            medioTransporte1: "",
            medioTransporte2: "",
            procedencia: guest.procedencia?.trim() || "",
            destino: guest.destino?.trim() || "",
            nacionalidad,
            fechaLugarNacimiento: "",
            estadoCivil: "Soltero(a)",
            profesion: "",
            motivoViaje: "turismo",
            formaPago: initialFormaPagoId,
            formaPagoNombre: initialFormaPagoNombre,
            facturarA: guest.facurarRazonSocial || "",
            facturarRuc: guest.facurarNumeroDocumento || "",
            tipoFacturacion: "alojamiento_consumo",
            tarjetaCreditoNumero: "",
            contactoEmergencia: guest.telefono || "",

            fechaEntrada: hospedaje?.fechaEntrada || new Date(),
            fechaSalida: hospedaje?.fechaSalida || new Date(),
            horaEntrada: "",
            precioAcordado: hospedaje?.precioAcordado || 0,
            numeroHabitacion: habNumero,
            tipoHabitacion: habTipo,
            numeroFolio: String(guest.id ?? index + 1).padStart(6, "0"),

            empresaImagen: empresa?.logo || "",
            empresaNombre: empresa?.nombre || 'HOTEL "SOL DEL ORIENTE"',
            empresaRazonSocial: empresa?.razonSocial || "SOL DEL CUSCO PERÚ S.R.L.",
            empresaSlogan: empresa?.slogan || "Disfrute la Excelencia de Nuestro Servicio",
            empresaDireccion: empresa?.direccion || "AV. TULLUMAYO N° 872 - CUSCO",
            empresaTelefono: empresa?.telefono || "084 233990",
            empresaEmail: empresa?.email || "hsolorientecusco@gmail.com",
            empresaRuc: empresa?.ruc || "20564517659",
        };
    };

    // console.log(currentGuest);
    const currentFormData =
        formDataMap[guestKey] || getInitialGuestData(currentGuest, selectedGuestIndex);

    useEffect(() => {
        const initialMap: Record<string, GuestCardData> = {};
        guests.forEach((g, idx) => {
            const key = g.id != null ? String(g.id) : `guest-${idx}`;
            initialMap[key] = getInitialGuestData(g, idx);
        });
        setFormDataMap(initialMap);
    }, [hospedaje, empresa, paises, tipoPagos, tiposDocumento]);

    const handleFieldChange = (field: keyof GuestCardData, value: string) => {
        setFormDataMap((prev) => ({
            ...prev,
            [guestKey]: {
                ...currentFormData,
                [field]: value,
            },
        }));
    };

    useEffect(() => {
        let isMounted = true;
        setLoadingPdf(true);

        const generate = async () => {
            try {
                const b64 = await generateTarjetaPdfBase64(currentFormData);
                if (isMounted) {
                    setPdfBase64(b64);
                    setLoadingPdf(false);
                }
            } catch (err) {
                console.error("Error al generar PDF:", err);
                if (isMounted) {
                    setLoadingPdf(false);
                }
            }
        };

        generate();

        return () => {
            isMounted = false;
        };
    }, [currentFormData]);

    const handlePrint = async () => {
        try {
            await printTarjetaPdf(currentFormData);
        } catch (err) {
            console.error("Error al imprimir:", err);
        }
    };

    const handleDownload = () => {
        if (!pdfBase64) return;
        const link = document.createElement("a");
        link.href = `data:application/pdf;base64,${pdfBase64}`;
        link.download = `Tarjeta_Registro_${(currentFormData.nombreCompleto || "Huesped").replace(/\s+/g, "_")}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const resolvedRoomNumber = roomNumber || hospedaje?.habitacion?.numero || "";
    const backHref = roomId
        ? `/dashboard/recepcion/ocupado/${roomId}`
        : "/dashboard/recepcion";
    const resolvedPrice =
        currentFormData.precioAcordado != null && currentFormData.precioAcordado !== ""
            ? formatPrice(Number(currentFormData.precioAcordado) || 0)
            : MISSING_VALUE;

    return (
        <div className="light-form flex flex-col gap-6 px-1 sm:px-2 pb-10 max-w-7xl mx-auto w-full">
            {/* 1. Header Row */}
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-200">
                <div className="space-y-1.5 min-w-0">
                    <Link
                        href={backHref}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                    >
                        <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
                        <span>
                            {resolvedRoomNumber
                                ? `Volver a Habitación N° ${resolvedRoomNumber}`
                                : "Volver a recepción"}
                        </span>
                    </Link>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Tarjeta de Registro de Huésped
                        </h1>
                        {resolvedRoomNumber && (
                            <span className="inline-flex flex-none whitespace-nowrap items-center px-2 py-0.5 rounded text-xs font-medium bg-zinc-100 text-zinc-800 border border-zinc-200 tabular-nums">
                                Habitación {resolvedRoomNumber}
                            </span>
                        )}
                    </div>

                    <p className="text-sm text-zinc-600">
                        Revisa los datos registrados del huésped y genera la ficha oficial de ingreso para imprimir o descargar.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-end">
                    <button
                        type="button"
                        onClick={handleDownload}
                        disabled={loadingPdf || !pdfBase64}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3.5 text-sm font-medium text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <ArrowDownTrayIcon className="size-4 text-zinc-600" aria-hidden="true" />
                        <span>Descargar PDF</span>
                    </button>

                    <button
                        type="button"
                        onClick={handlePrint}
                        disabled={loadingPdf || !pdfBase64}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 px-4 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <PrinterIcon className="size-4 text-white" aria-hidden="true" />
                        <span>Imprimir tarjeta</span>
                    </button>
                </div>
            </header>

            {/* 2. Guest Selector Tabs (if multiple guests) */}
            {guests.length > 1 && (
                <div className="flex items-center gap-3 border-b border-zinc-200 overflow-x-auto">
                    <span className="text-xs font-medium text-zinc-600 pb-2.5 flex items-center gap-1.5 shrink-0">
                        <UserIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                        Huéspedes
                    </span>
                    <div
                        role="tablist"
                        aria-label="Seleccionar huésped"
                        className="flex items-center gap-1 -mb-px"
                    >
                        {guests.map((g, idx) => {
                            const isActive = selectedGuestIndex === idx;
                            return (
                                <button
                                    key={g.id != null ? String(g.id) : `guest-${idx}`}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => setSelectedGuestIndex(idx)}
                                    className={`px-3 py-2.5 text-sm whitespace-nowrap border-b-2 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${isActive
                                        ? "border-zinc-950 text-zinc-950 font-semibold"
                                        : "border-transparent text-zinc-600 hover:text-zinc-950 hover:border-zinc-300 font-medium"
                                        }`}
                                >
                                    {g.nombreCompleto || `Huésped ${idx + 1}`}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* 3. Main Content: Guest Summary & Editable Field (Left) + Live PDF Preview (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Side: Registration Data Panel */}
                <section className="lg:col-span-5 rounded-lg border border-zinc-200 bg-white overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-zinc-200 bg-zinc-50/70 flex items-center justify-between gap-2">
                        <h2 className="text-sm font-semibold text-zinc-950">
                            Datos de la tarjeta
                        </h2>
                        <span className="text-xs text-zinc-600 tabular-nums">
                            Folio N° {currentFormData.numeroFolio || MISSING_VALUE}
                        </span>
                    </div>

                    <div className="p-5 space-y-6">
                        {/* Editable Field Highlighted Cleanly */}
                        <div className="p-4 rounded-md border border-zinc-200 bg-zinc-50/70 space-y-2">
                            <label
                                htmlFor="tarjeta-profesion"
                                className="block text-sm font-medium text-zinc-900"
                            >
                                Profesión u ocupación
                            </label>
                            <input
                                id="tarjeta-profesion"
                                type="text"
                                value={currentFormData.profesion ?? ""}
                                onChange={(e) => handleFieldChange("profesion", e.target.value)}
                                placeholder="Ej. Ingeniero, Docente, Empresario..."
                                aria-describedby="profesion-help"
                                className="h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 transition-colors"
                            />
                            <p id="profesion-help" className="text-xs text-zinc-600">
                                Campo opcional editable; actualiza la vista previa en tiempo real antes de imprimir.
                            </p>
                        </div>

                        {/* Section: Datos personales */}
                        <div className="space-y-3">
                            <h3 className="text-xs font-semibold text-zinc-900 pb-2 border-b border-zinc-200">
                                Datos personales
                            </h3>
                            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                                <div className="col-span-2">
                                    <dt className="text-xs text-zinc-600">Nombre completo</dt>
                                    <dd className="mt-0.5 font-medium text-zinc-950">
                                        {currentFormData.nombreCompleto || MISSING_VALUE}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-zinc-600">
                                        {currentFormData.tipoDocumentoNombre || "Documento"}
                                    </dt>
                                    <dd className="mt-0.5 font-medium text-zinc-950 tabular-nums">
                                        {currentFormData.numeroDocumento || MISSING_VALUE}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-zinc-600">Edad y sexo</dt>
                                    <dd className="mt-0.5 text-zinc-900 tabular-nums">
                                        {currentFormData.edad ? `${currentFormData.edad} años` : MISSING_VALUE}
                                        {" · "}
                                        {SEXO_LABELS[currentFormData.sexo || ""] || MISSING_VALUE}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-zinc-600">País</dt>
                                    <dd className="mt-0.5 text-zinc-900">
                                        {currentFormData.pais || MISSING_VALUE}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-zinc-600">Nacionalidad</dt>
                                    <dd className="mt-0.5 text-zinc-900">
                                        {currentFormData.nacionalidad || MISSING_VALUE}
                                    </dd>
                                </div>
                                <div className="col-span-2">
                                    <dt className="text-xs text-zinc-600">Estado civil</dt>
                                    <dd className="mt-0.5 text-zinc-900">
                                        {currentFormData.estadoCivil || MISSING_VALUE}
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        {/* Section: Domicilio y viaje */}
                        <div className="space-y-3">
                            <h3 className="text-xs font-semibold text-zinc-900 pb-2 border-b border-zinc-200">
                                Domicilio y viaje
                            </h3>
                            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                                <div className="col-span-2">
                                    <dt className="text-xs text-zinc-600">Domicilio / dirección</dt>
                                    <dd className="mt-0.5 text-zinc-900 leading-relaxed">
                                        {currentFormData.direccion || MISSING_VALUE}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-zinc-600">Procedencia</dt>
                                    <dd className="mt-0.5 text-zinc-900">
                                        {currentFormData.procedencia || MISSING_VALUE}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-zinc-600">Destino</dt>
                                    <dd className="mt-0.5 text-zinc-900">
                                        {currentFormData.destino || MISSING_VALUE}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-zinc-600">Motivo de viaje</dt>
                                    <dd className="mt-0.5 text-zinc-900">
                                        {MOTIVO_LABELS[currentFormData.motivoViaje || ""] ||
                                            currentFormData.motivoViaje ||
                                            MISSING_VALUE}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-zinc-600">Forma de pago</dt>
                                    <dd className="mt-0.5 text-zinc-900">
                                        {currentFormData.formaPagoNombre || MISSING_VALUE}
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        {/* Section: Facturación y contacto */}
                        <div className="space-y-3">
                            <h3 className="text-xs font-semibold text-zinc-900 pb-2 border-b border-zinc-200">
                                Facturación y contacto
                            </h3>
                            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                                <div>
                                    <dt className="text-xs text-zinc-600">Facturar a</dt>
                                    <dd className="mt-0.5 text-zinc-900">
                                        {currentFormData.facturarA || MISSING_VALUE}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-zinc-600">RUC factura</dt>
                                    <dd className="mt-0.5 text-zinc-900 tabular-nums">
                                        {currentFormData.facturarRuc || MISSING_VALUE}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-zinc-600">Tarifa acordada</dt>
                                    <dd className="mt-0.5 font-medium text-zinc-950 tabular-nums">
                                        {resolvedPrice}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-zinc-600">Teléfono / emergencia</dt>
                                    <dd className="mt-0.5 text-zinc-900 tabular-nums">
                                        {currentFormData.contactoEmergencia || MISSING_VALUE}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </section>

                {/* Right Side: Live PDF Preview */}
                <section className="lg:col-span-7 rounded-lg border border-zinc-200 bg-white overflow-hidden min-h-[750px] flex flex-col">
                    <div className="px-5 py-3.5 border-b border-zinc-200 bg-zinc-50/70 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <DocumentTextIcon className="size-4 text-zinc-600" aria-hidden="true" />
                            <h2 className="text-sm font-semibold text-zinc-950">
                                Vista previa del documento
                            </h2>
                        </div>
                        {loadingPdf ? (
                            <span className="inline-flex items-center gap-2 text-xs text-zinc-600">
                                <span className="size-3.5 rounded-full border-2 border-zinc-300 border-t-zinc-900 animate-spin" />
                                Generando documento...
                            </span>
                        ) : pdfBase64 ? (
                            <span className="text-xs text-zinc-600">Listo para imprimir</span>
                        ) : null}
                    </div>

                    <div className="flex-1 relative bg-zinc-100 flex items-center justify-center">
                        {loadingPdf && !pdfBase64 ? (
                            <div className="flex flex-col items-center gap-3 p-12 text-zinc-600">
                                <div className="size-7 rounded-full border-2 border-zinc-300 border-t-zinc-900 animate-spin" />
                                <span className="text-sm font-medium text-zinc-700">
                                    Generando vista previa del documento...
                                </span>
                            </div>
                        ) : pdfBase64 ? (
                            <iframe
                                title="Vista previa Tarjeta de Registro"
                                src={`data:application/pdf;base64,${pdfBase64}`}
                                className="w-full h-[780px] border-0 bg-zinc-100"
                            />
                        ) : (
                            <div className="text-zinc-600 text-sm p-8 text-center">
                                No se pudo generar la vista previa del documento.
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
