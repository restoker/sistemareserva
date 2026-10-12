"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Button,
    Card,
    CardBody,
    CardHeader,
    Input,
    Select,
    SelectItem,
    Tabs,
    Tab,
    Chip,
    Spinner,
} from "@heroui/react";
import {
    PrinterIcon,
    ArrowLeftIcon,
    ArrowDownTrayIcon,
    DocumentTextIcon,
    SparklesIcon,
    UserIcon,
} from "@heroicons/react/24/outline";
import {
    GuestCardData,
    generateTarjetaPdfBase64,
    printTarjetaPdf,
} from "./tarjetaRegistroPdf";
import { Pais, TipoPago } from "@/interfaces";
import { getNationality as resolveNationality } from "@/lib/nacionalidades";

export interface Guest {
    id?: number | string;
    edad: number | null;
    genero: "M" | "F" | "O" | null;
    nombreCompleto?: string | null;
    numeroDocumento?: string | null;
    direccion?: string | null;
    telefono?: string | null;
    email?: string | null;
    pais?: string | null;
    tipoDocumento?: {
        nombre?: string | null;
    } | null;
    facurarNumeroDocumento?: string | null;//el ruc de la empresa, si es que es empresa
    facurarRazonSocial?: string | null;
    facurarDireccion?: string | null;
    facurarEmail?: string | null;
    facurarTelefono?: string | null;
    firma?: string | null;
    firmaRecepcionista?: string | null;
    documentoEscaneado?: string | null;
    [key: string]: any;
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
    [key: string]: any;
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

interface TarjetaHuespedProps {
    hospedaje: Hospedaje | null;
    empresa: Empresa | null;
    roomNumber?: string | number | null;
    paises: Pais[] | null;
    tipoPagos?: TipoPago[] | null;
}

export default function TarjetaHuesped({
    hospedaje,
    empresa,
    roomNumber,
    paises,
    tipoPagos,
}: TarjetaHuespedProps) {
    const router = useRouter();
    const guests = hospedaje?.huespedes && hospedaje.huespedes.length > 0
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

    // Form state per guest ID
    const [formDataMap, setFormDataMap] = useState<Record<string, GuestCardData>>({});
    const [pdfBase64, setPdfBase64] = useState<string>("");
    const [loadingPdf, setLoadingPdf] = useState<boolean>(true);

    const guestKey = currentGuest?.id != null ? String(currentGuest.id) : `guest-${selectedGuestIndex}`;

    const getNombrePais = (abreviatura?: string | null): string => {
        if (!abreviatura) return "";
        const paisEncontrado = paises?.find(
            (p) =>
                p.id.trim().toLowerCase() === abreviatura.trim().toLowerCase() ||
                p.nombre.trim().toLowerCase() === abreviatura.trim().toLowerCase()
        );
        return paisEncontrado ? paisEncontrado.nombre : abreviatura;
    };

    const getNationality = (
        abreviatura?: string | null,
        genero?: "M" | "F" | "O" | string | null
    ): string => {
        return resolveNationality(abreviatura, genero);
    };

    const getInitialGuestData = (guest: Guest, index: number): GuestCardData => {
        //console.log(guest);
        const docTipoName = guest.tipoDocumento?.nombre || "DNI";
        const habNumero = roomNumber || hospedaje?.habitacion?.numero || "";
        const habTipo = hospedaje?.habitacion?.tipoHabitacion?.nombre || "";
        const formattedEdad = guest.edad != null ? String(guest.edad) : "";
        const paisNombre = getNombrePais(guest.pais);
        const defaultGentilicio = guest.genero === "F" ? "Peruana" : "Peruano";
        const nacionalidad = getNationality(guest.pais, guest.genero) || defaultGentilicio;

        // Tipo de pago from estadia or default to Efectivo
        const matchingTipoPago = tipoPagos?.find((t) => t.id === hospedaje?.tipoPagoId);
        const defaultTipoPago =
            matchingTipoPago ||
            tipoPagos?.find((t) => t.nombre.toLowerCase().includes("efectivo")) ||
            tipoPagos?.[0];
        const initialFormaPagoId = defaultTipoPago ? defaultTipoPago.id : "efectivo";
        const initialFormaPagoNombre = defaultTipoPago ? defaultTipoPago.nombre : "Efectivo";

        return {
            // Guest data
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
            procedencia: "",
            destino: "",
            nacionalidad: nacionalidad,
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

            // Stay data
            fechaEntrada: hospedaje?.fechaEntrada || new Date(),
            fechaSalida: hospedaje?.fechaSalida || new Date(),
            horaEntrada: "",
            precioAcordado: hospedaje?.precioAcordado || 0,
            numeroHabitacion: habNumero,
            tipoHabitacion: habTipo,
            numeroFolio: String(currentGuest.id).padStart(6, "0"),

            // Hotel Info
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

    const currentFormData = formDataMap[guestKey] || getInitialGuestData(currentGuest, selectedGuestIndex);

    // Initialize state map if empty
    useEffect(() => {
        const initialMap: Record<string, GuestCardData> = {};
        guests.forEach((g, idx) => {
            const key = g.id != null ? String(g.id) : `guest-${idx}`;
            initialMap[key] = getInitialGuestData(g, idx);
        });
        setFormDataMap(initialMap);
    }, [hospedaje, empresa, paises, tipoPagos]);

    // Update current guest data field
    const handleFieldChange = (field: keyof GuestCardData, value: any) => {
        setFormDataMap((prev) => ({
            ...prev,
            [guestKey]: {
                ...currentFormData,
                [field]: value,
            },
        }));
    };

    // Regenerate PDF preview whenever currentFormData changes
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

    // Actions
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

    return (
        <div className="flex flex-col gap-6 py-6 px-2 sm:px-6 max-w-7xl mx-auto text-slate-100">
            {/* Top Navigation Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/80 backdrop-blur-md p-4 rounded-2xl border border-slate-800 shadow-xl">
                <div className="flex items-center gap-3">
                    <Button
                        isIconOnly
                        variant="flat"
                        color="secondary"
                        aria-label="Volver"
                        className="rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700"
                        onPress={() => router.back()}
                    >
                        <ArrowLeftIcon className="w-5 h-5" />
                    </Button>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl sm:text-2xl font-bold bg-linear-to-r from-lime-100 via-lime-100 to-lime-100 bg-clip-text text-transparent">
                                Tarjeta de Registro de Huésped
                            </h1>
                            <Chip size="sm" color="success" variant="shadow" className="font-semibold">
                                Habitación {roomNumber || hospedaje?.habitacion?.numero || ""}
                            </Chip>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                            Vista previa oficial en PDF con biblioteca pdfmake.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <Button
                        color="primary"
                        variant="solid"
                        startContent={<PrinterIcon className="w-5 h-5" />}
                        className="font-semibold shadow-lg shadow-lime-500/20 rounded-xl"
                        onPress={handlePrint}
                        isDisabled={loadingPdf || !pdfBase64}
                    >
                        Imprimir Tarjeta
                    </Button>
                    <Button
                        color="secondary"
                        variant="flat"
                        startContent={<ArrowDownTrayIcon className="w-5 h-5" />}
                        className="font-semibold bg-zinc-800 text-slate-200 hover:bg-zinc-700 rounded-xl"
                        onPress={handleDownload}
                        isDisabled={loadingPdf || !pdfBase64}
                    >
                        Descargar PDF
                    </Button>
                </div>
            </div>

            {/* Guest Selector Tabs (if multiple guests) */}
            {guests.length > 1 && (
                <div className="flex items-center gap-2 bg-zinc-900/60 p-2 rounded-xl border border-slate-800 overflow-x-auto">
                    <span className="text-xs font-semibold text-slate-400 px-2 flex items-center gap-1 shrink-0">
                        <UserIcon className="w-4 h-4 text-lime-400" /> Huéspedes:
                    </span>
                    <Tabs
                        selectedKey={String(selectedGuestIndex)}
                        onSelectionChange={(key) => setSelectedGuestIndex(Number(key))}
                        color="primary"
                        variant="bordered"
                        radius="full"
                        aria-label="Seleccionar Huésped"
                    >
                        {guests.map((g, idx) => (
                            <Tab
                                key={String(idx)}
                                title={
                                    <div className="flex items-center gap-1.5 px-1">
                                        <span>{g.nombreCompleto || `Huésped ${idx + 1}`}</span>
                                        <Chip size="sm" variant="dot" color="primary" className="text-[10px]" />
                                    </div>
                                }
                            />
                        ))}
                    </Tabs>
                </div>
            )}

            {/* Main Content: Split Screen Editor & Live PDF Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Side: Dynamic Controls Panel */}
                <Card className="lg:col-span-5 bg-slate-900/90 border border-slate-800 shadow-2xl rounded-2xl max-h-[850px] overflow-y-auto">
                    <CardHeader className="flex items-center gap-2 px-5 pt-5 pb-2 border-b border-slate-800/80 sticky top-0 bg-slate-900/95 z-10">
                        <SparklesIcon className="w-5 h-5 text-amber-400" />
                        <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">
                            Datos de Tarjeta de Registro
                        </h2>
                    </CardHeader>

                    <CardBody className="p-5 flex flex-col gap-4 text-slate-200">
                        {/* Section 1: Personal Info */}
                        <div className="flex flex-col gap-3">
                            <span className="text-xs font-bold text-lime-400 uppercase tracking-wider">
                                1. Datos Personales
                            </span>
                            <Input
                                isDisabled
                                label="Nombre Completo"
                                placeholder="Nombre del huésped"
                                size="sm"
                                variant="bordered"
                                value={currentFormData.nombreCompleto ?? ""}
                                onChange={(e) => handleFieldChange("nombreCompleto", e.target.value)}
                            />

                            <div className="grid grid-cols-2 gap-3">
                                <Input
                                    isDisabled
                                    label="N° Documento"
                                    size="sm"
                                    variant="bordered"
                                    value={currentFormData.numeroDocumento ?? ""}
                                    onChange={(e) => handleFieldChange("numeroDocumento", e.target.value)}
                                />
                                <Input
                                    isDisabled
                                    label="Edad"
                                    placeholder="Ej: 32"
                                    size="sm"
                                    variant="bordered"
                                    value={currentFormData.edad ?? ""}
                                    onChange={(e) => handleFieldChange("edad", e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <Select
                                    isDisabled
                                    label="Sexo"
                                    size="sm"
                                    variant="bordered"
                                    selectedKeys={new Set([currentFormData.sexo || "M"])}
                                    onChange={(e) => handleFieldChange("sexo", e.target.value)}
                                >
                                    <SelectItem key="M">Masculino (M)</SelectItem>
                                    <SelectItem key="F">Femenino (F)</SelectItem>
                                    <SelectItem key="O">Otros (O)</SelectItem>
                                </Select>

                                <Input
                                    isDisabled
                                    label="País"
                                    size="sm"
                                    variant="bordered"
                                    value={currentFormData.pais ?? ""}
                                    onChange={(e) => handleFieldChange("pais", e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <Input
                                    isDisabled
                                    label="Nacionalidad"
                                    size="sm"
                                    variant="bordered"
                                    value={currentFormData.nacionalidad ?? ""}
                                    onChange={(e) => handleFieldChange("nacionalidad", e.target.value)}
                                />
                                <Input
                                    isDisabled
                                    label="Estado Civil"
                                    size="sm"
                                    variant="bordered"
                                    value={currentFormData.estadoCivil ?? ""}
                                    onChange={(e) => handleFieldChange("estadoCivil", e.target.value)}
                                />
                            </div>

                            <Input
                                label="Profesión / Ocupación"
                                size="sm"
                                variant="bordered"
                                value={currentFormData.profesion ?? ""}
                                onChange={(e) => handleFieldChange("profesion", e.target.value)}
                            />
                        </div>

                        {/* Section 2: Address & Travel */}
                        <div className="flex flex-col gap-3 pt-2 border-t border-zinc-800">
                            <span className="text-xs font-bold text-lime-400 uppercase tracking-wider">
                                2. Domicilio & Procedencia
                            </span>
                            <Input
                                isDisabled
                                label="Domicilio / Dirección"
                                size="sm"
                                variant="bordered"
                                value={currentFormData.direccion ?? ""}
                                onChange={(e) => handleFieldChange("direccion", e.target.value)}
                            />

                            <div className="grid grid-cols-2 gap-3">
                                <Input
                                    isDisabled
                                    label="Procedencia"
                                    placeholder="Ej: Lima"
                                    size="sm"
                                    variant="bordered"
                                    value={currentFormData.procedencia ?? ""}
                                    onChange={(e) => handleFieldChange("procedencia", e.target.value)}
                                />
                                <Input
                                    isDisabled
                                    label="Destino"
                                    placeholder="Ej: Machu Picchu"
                                    size="sm"
                                    variant="bordered"
                                    value={currentFormData.destino ?? ""}
                                    onChange={(e) => handleFieldChange("destino", e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <Select
                                    isDisabled
                                    label="Motivo de Viaje"
                                    size="sm"
                                    variant="bordered"
                                    selectedKeys={new Set([currentFormData.motivoViaje || "turismo"])}
                                    onChange={(e) => handleFieldChange("motivoViaje", e.target.value)}
                                >
                                    <SelectItem key="turismo">Turismo / Tourism</SelectItem>
                                    <SelectItem key="negocios">Negocios / Business</SelectItem>
                                    <SelectItem key="otros">Otros / Others</SelectItem>
                                </Select>

                                <Select
                                    isDisabled
                                    label="Forma de Pago"
                                    size="sm"
                                    variant="bordered"
                                    selectedKeys={
                                        (() => {
                                            const currentKey =
                                                tipoPagos?.find(
                                                    (t) =>
                                                        t.id === currentFormData.formaPago ||
                                                        t.nombre.toLowerCase() === (currentFormData.formaPago || "").toLowerCase()
                                                )?.id || currentFormData.formaPago || "";
                                            return currentKey ? new Set([currentKey]) : new Set([]);
                                        })()
                                    }
                                    onChange={(e) => {
                                        const selectedId = e.target.value;
                                        const matched = tipoPagos?.find((t) => t.id === selectedId);
                                        setFormDataMap((prev) => ({
                                            ...prev,
                                            [guestKey]: {
                                                ...currentFormData,
                                                formaPago: selectedId,
                                                formaPagoNombre: matched ? matched.nombre : selectedId,
                                            },
                                        }));
                                    }}
                                >
                                    {tipoPagos && tipoPagos.length > 0 ? (
                                        tipoPagos.map((tipo) => (
                                            <SelectItem key={tipo.id} textValue={tipo.nombre}>
                                                {tipo.nombre}
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <SelectItem key="efectivo" textValue="Efectivo">
                                            Efectivo / Cash
                                        </SelectItem>
                                    )}
                                </Select>
                            </div>
                        </div>

                        {/* Section 3: Billing & Stay Details */}
                        <div className="flex flex-col gap-3 pt-2 border-t border-slate-800">
                            <span className="text-xs font-bold text-lime-400 uppercase tracking-wider">
                                3. Facturación & Folio
                            </span>
                            <div className="grid grid-cols-2 gap-3">
                                <Input
                                    isDisabled
                                    label="Facturar a"
                                    size="sm"
                                    variant="bordered"
                                    value={currentFormData.facturarA ?? ""}
                                    onChange={(e) => handleFieldChange("facturarA", e.target.value)}
                                />
                                <Input
                                    isDisabled
                                    label="RUC Factura"
                                    size="sm"
                                    variant="bordered"
                                    value={currentFormData.facturarRuc ?? ""}
                                    onChange={(e) => handleFieldChange("facturarRuc", e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <Input
                                    isDisabled
                                    readOnly
                                    label="N° Folio / Tarjeta"
                                    size="sm"
                                    variant="bordered"
                                    value={currentFormData.numeroFolio ?? ""}
                                    onChange={(e) => handleFieldChange("numeroFolio", e.target.value)}
                                />
                                <Input
                                    isDisabled
                                    label="Tarifa / Precio (S/)"
                                    size="sm"
                                    variant="bordered"
                                    value={currentFormData.precioAcordado != null ? String(currentFormData.precioAcordado) : ""}
                                    onChange={(e) => handleFieldChange("precioAcordado", e.target.value)}
                                />
                            </div>

                            <Input
                                isDisabled
                                label="Teléfono / Emergencia"
                                size="sm"
                                variant="bordered"
                                value={currentFormData.contactoEmergencia ?? ""}
                                onChange={(e) => handleFieldChange("contactoEmergencia", e.target.value)}
                            />
                        </div>
                    </CardBody>
                </Card>

                {/* Right Side: Live PDF Preview */}
                <Card className="lg:col-span-7 bg-slate-900/90 border border-slate-800 shadow-2xl rounded-2xl overflow-hidden min-h-[750px] flex flex-col">
                    <CardHeader className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-950/60">
                        <div className="flex items-center gap-2">
                            <DocumentTextIcon className="w-5 h-5 text-lime-400" />
                            <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">
                                Vista Previa del PDF
                            </h2>
                        </div>
                        {loadingPdf && (
                            <div className="flex items-center gap-2 text-xs text-lime-400">
                                <Spinner size="sm" color="primary" /> Generando documento...
                            </div>
                        )}
                    </CardHeader>

                    <CardBody className="p-0 flex-1 relative bg-slate-950 flex items-center justify-center">
                        {loadingPdf && !pdfBase64 ? (
                            <div className="flex flex-col items-center gap-3 p-12 text-slate-400">
                                <Spinner size="lg" color="primary" />
                                <span className="text-sm font-medium">Cargando PDF con pdfmake...</span>
                            </div>
                        ) : pdfBase64 ? (
                            <iframe
                                title="Vista previa Tarjeta de Registro"
                                src={`data:application/pdf;base64,${pdfBase64}`}
                                className="w-full h-[780px] border-none bg-slate-900"
                            />
                        ) : (
                            <div className="text-slate-500 text-sm p-8 text-center">
                                No se pudo generar la vista previa del PDF.
                            </div>
                        )}
                    </CardBody>
                </Card>
            </div>
        </div>
    );
}

