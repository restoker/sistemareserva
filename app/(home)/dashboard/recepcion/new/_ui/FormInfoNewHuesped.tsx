'use client';

import React, { useRef, useState, useEffect } from 'react';
import {
    addToast,
    Autocomplete,
    AutocompleteItem,
    Avatar,
    Button,
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    Spinner,
} from '@heroui/react';
import { TipoDocumento, Pais } from '@/interfaces';
import {
    PhoneIcon,
    MagnifyingGlassIcon,
    UserIcon,
    HomeIcon,
    EnvelopeIcon,
    IdentificationIcon,
    CalendarIcon,
    SparklesIcon,
    GlobeAmericasIcon,
    ChevronDownIcon,
    CloudArrowDownIcon,
    PaperClipIcon,
    DocumentTextIcon,
    PhotoIcon,
    XMarkIcon,
    CheckCircleIcon,
    EyeIcon,
    BuildingOffice2Icon,
    MapPinIcon,
    FlagIcon,
    TruckIcon,
    BriefcaseIcon,
} from '@heroicons/react/24/outline';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { newHuespedSchema } from '@/types/new-huesped-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { getInfoDocumento } from '@/server/actions/get-info-reservante';
import { getTemporalHuespedByPersonAction } from '@/server/actions/hospedaje/get-temporal-huesped-action';
import { AnimatePresence, motion } from 'framer-motion';

interface FormInfoNewHuespedProps {
    isOpen: boolean;
    onOpen?: () => void;
    onOpenChange: (open: boolean) => void;
    tiposDocumento: TipoDocumento[];
    paises: Pais[];
    append: (data: z.input<typeof newHuespedSchema>) => void;
    roomId?: string;
    // personNumber?: number;
    token?: string;
    persons?: number;
}

interface AttachedFileInfo {
    name: string;
    size: string;
    type: 'image' | 'pdf';
    previewUrl: string | null;
}

const FormInfoNewHuesped = ({
    isOpen,
    onOpenChange,
    tiposDocumento,
    paises,
    append,
    roomId,
    // personNumber,
    token,
    persons
}: FormInfoNewHuespedProps) => {
    const [loading, setLoading] = useState(false);
    const [isExternalLoading, setIsExternalLoading] = useState(false);
    const [selectedPerson, setSelectedPerson] = useState<number | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [fileInfo, setFileInfo] = useState<AttachedFileInfo | null>(null);
    const [showFullImageModal, setShowFullImageModal] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (!isOpen) {
            setSelectedPerson(null);
        }
    }, [isOpen]);

    const {
        reset,
        formState: { errors },
        setValue,
        handleSubmit,
        control,
        watch,
    } = useForm<z.input<typeof newHuespedSchema>>({
        mode: 'onChange',
        resolver: zodResolver(newHuespedSchema),
        defaultValues: {
            tipoHuesped: 'natural',
            tipoDocumentoId: '',
            nombreCompleto: '',
            numeroDocumento: '',
            edad: undefined,
            genero: 'M',
            telefono: '',
            email: '',
            direccion: '',
            pais: '',
            ciudad: '',
            procedencia: '',
            motivoViaje: 'turismo',
            destino: '',
            medioTransporte: '',
            saldo: 0,
            documentoAdjunto: undefined,
        },
    });

    const formatFileSize = (bytes: number): string => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    const processSelectedFile = (file: File) => {
        const isImage = file.type.startsWith('image/');
        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

        if (!isImage && !isPdf) {
            addToast({
                title: 'Formato no soportado',
                description: 'Solo se permiten imagenes (PNG, JPG, WEBP) o archivos PDF.',
                color: 'warning',
            });
            return;
        }

        const MAX_BYTES = 10 * 1024 * 1024; // 10MB
        if (file.size > MAX_BYTES) {
            addToast({
                title: 'Archivo demasiado grande',
                description: 'El archivo no debe superar los 10MB.',
                color: 'danger',
            });
            return;
        }

        if (isImage) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const dataUrl = e.target?.result as string;
                setFileInfo({
                    name: file.name,
                    size: formatFileSize(file.size),
                    type: 'image',
                    previewUrl: dataUrl,
                });
                setValue('documentoAdjunto', dataUrl);
            };
            reader.readAsDataURL(file);
        } else {
            const previewUrl = URL.createObjectURL(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                const dataUrl = e.target?.result as string;
                setFileInfo({
                    name: file.name,
                    size: formatFileSize(file.size),
                    type: 'pdf',
                    previewUrl: previewUrl,
                });
                setValue('documentoAdjunto', dataUrl);
            };
            reader.readAsDataURL(file);
        }

        addToast({
            title: 'Archivo adjuntado',
            description: `${file.name} listo para guardar`,
            color: 'success',
        });

    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0 && files[0]) {
            processSelectedFile(files[0]);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files && files.length > 0 && files[0]) {
            processSelectedFile(files[0]);
        }
    };

    const removeAttachedFile = () => {
        if (fileInfo?.previewUrl && fileInfo.type === 'pdf') {
            URL.revokeObjectURL(fileInfo.previewUrl);
        }
        setFileInfo(null);
        setValue('documentoAdjunto', undefined);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const searchDocument = async (tipo: string, numero: string) => {
        if (!tipo || !numero) {
            addToast({
                title: 'Campos requeridos',
                description: 'Debe seleccionar un tipo de documento e ingresar el numero antes de buscar',
                color: 'warning',
            });
            return;
        }
        setLoading(true);
        try {
            const response = await getInfoDocumento(tipo, numero);
            if (response && response.ok) {
                if (response.isDNI) {
                    setValue('nombreCompleto', `${response.data.nombres} ${response.data.apellidos}`);
                } else if (response.isRuc) {
                    setValue('nombreCompleto', response.data.name);
                    setValue('direccion', response.data.address || '');
                } else if (response.isCurrent) {
                    setValue('nombreCompleto', response.data.nombreCompleto || '');
                    setValue('direccion', response.data.direccion || '');
                    setValue('email', response.data.email || '');
                    setValue('telefono', response.data.telefono || '');
                    const resData = response.data as any;
                    if (resData.edad) setValue('edad', Number(resData.edad));
                    if (resData.genero) setValue('genero', resData.genero);
                    if (resData.ciudad) setValue('ciudad', resData.ciudad);
                    if (resData.procedencia) setValue('procedencia', resData.procedencia);
                    if (resData.destino) setValue('destino', resData.destino);
                    if (resData.medioTransporte) setValue('medioTransporte', resData.medioTransporte);
                    if (resData.motivoViaje) setValue('motivoViaje', resData.motivoViaje);
                }
                addToast({
                    title: 'Busqueda exitosa',
                    description: 'Informacion cargada correctamente',
                    color: 'success',
                });
            } else {
                addToast({
                    title: 'Sin resultados',
                    description: 'No se encontro informacion para el documento',
                    color: 'warning',
                });
            }
        } catch (err) {
            console.error('Error al buscar documento:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleResetAndClose = () => {
        if (fileInfo?.previewUrl && fileInfo.type === 'pdf') {
            URL.revokeObjectURL(fileInfo.previewUrl);
        }
        setFileInfo(null);
        setSelectedPerson(null);
        reset();
        onOpenChange(false);
    };

    const onSubmit = (data: z.input<typeof newHuespedSchema>) => {
        append(data);
        handleResetAndClose();
    };

    const getInfoHuesped = async () => {
        if (!roomId) {
            addToast({
                title: 'Error',
                description: 'Debe seleccionar una habitación antes de obtener los datos externos.',
                color: 'danger',
            });
            return;
        }
        if (!selectedPerson || Number(selectedPerson) < 1) {
            addToast({
                title: 'Seleccione un pasajero',
                description: 'Debe seleccionar el número de pasajero antes de obtener los datos externos.',
                color: 'warning',
            });
            return;
        }

        try {
            setIsExternalLoading(true);
            const response = await getTemporalHuespedByPersonAction({
                person: selectedPerson,
                roomId: roomId,
                token: token || undefined,
            });

            if (response && response.ok && response.data) {
                const data = response.data;

                setValue('tipoHuesped', 'natural', { shouldValidate: true });

                if (data.tipoDocumentoId) {
                    const matchedTipo = tiposDocumento.find(
                        (t) => t.id === data.tipoDocumentoId || t.nombre.toLowerCase() === data.tipoDocumentoId.toLowerCase()
                    );
                    setValue('tipoDocumentoId', matchedTipo ? matchedTipo.id : data.tipoDocumentoId, { shouldValidate: true });
                }

                if (data.numeroDocumento) {
                    setValue('numeroDocumento', data.numeroDocumento, { shouldValidate: true });
                }

                const nombreCompleto = [data.nombre, data.apellidos].filter(Boolean).join(' ').trim();
                if (nombreCompleto) {
                    setValue('nombreCompleto', nombreCompleto, { shouldValidate: true });
                }

                if (data.edad !== null && data.edad !== undefined) {
                    setValue('edad', Number(data.edad), { shouldValidate: true });
                }

                if (data.genero && ['M', 'F', 'O'].includes(data.genero)) {
                    setValue('genero', data.genero as 'M' | 'F' | 'O', { shouldValidate: true });
                }

                if (data.telefono) {
                    setValue('telefono', data.telefono, { shouldValidate: true });
                }

                if (data.email) {
                    setValue('email', data.email, { shouldValidate: true });
                }

                if (data.direccion) {
                    setValue('direccion', data.direccion, { shouldValidate: true });
                }

                if (data.pais) {
                    const matchedPais = paises.find(
                        (p) => p.id.toLowerCase() === data.pais.toLowerCase() || p.nombre.toLowerCase() === data.pais.toLowerCase()
                    );
                    setValue('pais', matchedPais ? matchedPais.id : data.pais, { shouldValidate: true });
                }

                if (data.ciudad) {
                    setValue('ciudad', data.ciudad, { shouldValidate: true });
                }

                if (data.procedencia) {
                    setValue('procedencia', data.procedencia, { shouldValidate: true });
                }

                if (data.destino) {
                    setValue('destino', data.destino, { shouldValidate: true });
                }

                if (data.medioTransporte) {
                    setValue('medioTransporte', data.medioTransporte, { shouldValidate: true });
                }

                if (data.motivoViaje) {
                    const motivo = data.motivoViaje.toLowerCase();
                    if (['turismo', 'negocios', 'otro'].includes(motivo)) {
                        setValue('motivoViaje', motivo as 'turismo' | 'negocios' | 'otro', { shouldValidate: true });
                    }
                }

                if (data.documentoAdjunto) {
                    const isPdf =
                        data.documentoAdjunto.toLowerCase().endsWith('.pdf') ||
                        data.documentoAdjunto.includes('application/pdf');
                    setFileInfo({
                        name: isPdf ? `documento_pasajero_${selectedPerson}.pdf` : `documento_pasajero_${selectedPerson}.jpg`,
                        size: 'Adjunto externo',
                        type: isPdf ? 'pdf' : 'image',
                        previewUrl: data.documentoAdjunto,
                    });
                    setValue('documentoAdjunto', data.documentoAdjunto, { shouldValidate: true });
                }

                addToast({
                    title: 'Datos externos obtenidos',
                    description: response.msg || `Se cargó la información del pasajero #${selectedPerson}.`,
                    color: 'success',
                });
            } else {
                addToast({
                    title: 'Sin datos externos',
                    description: response?.msg || `No se encontró información temporal para el pasajero #${selectedPerson}.`,
                    color: 'warning',
                });
            }
        } catch (error) {
            console.error('Error al obtener datos externos del huésped:', error);
            addToast({
                title: 'Error de conexión',
                description: 'No se pudo consultar la información externa del huésped.',
                color: 'danger',
            });
        } finally {
            setIsExternalLoading(false);
        }
    };


    return (
        <Modal
            isOpen={isOpen}
            onOpenChange={(open) => {
                if (!open) {
                    handleResetAndClose();
                } else {
                    onOpenChange(true);
                }
            }}
            size="4xl"
            placement="center"
            backdrop="blur"
            classNames={{
                base: 'bg-zinc-950 border border-zinc-800 text-zinc-100 shadow-2xl rounded-2xl overflow-hidden',
                header: 'border-b border-zinc-800/80 bg-zinc-900/60 px-6 py-4',
                body: 'p-6 max-h-[82vh] overflow-y-auto',
                footer: 'border-t border-zinc-800/80 bg-zinc-900/40 px-6 py-3',
            }}
        >
            <ModalContent>
                {(onClose) => (
                    <>
                        {loading && (
                            <div className="absolute inset-0 bg-zinc-950/75 backdrop-blur-xs z-50 flex items-center justify-center flex-col gap-2.5">
                                <Spinner size="lg" color="primary" />
                                <span className="text-sm font-medium text-slate-300">Procesando informacion...</span>
                            </div>
                        )}

                        <ModalHeader className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center shrink-0">
                                <UserIcon className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold bg-linear-to-r from-lime-100 via-indigo-100 to-purple-100 bg-clip-text text-transparent">
                                    Registrar Nuevo Huesped
                                </h2>
                                <p className="text-xs text-slate-400 font-normal mt-0.5">
                                    Complete los campos en el orden en el que aparecen para registrar al nuevo huesped.
                                </p>
                            </div>
                        </ModalHeader>

                        <ModalBody className="space-y-4">
                            {/* Banner de Fuente Externa */}
                            <div className="rounded-2xl border border-lime-500/40 bg-lime-500/10 p-4 shadow-lg backdrop-blur-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime-500 text-slate-950 shadow-md shadow-lime-500/30 font-bold">
                                        <SparklesIcon className="w-5 h-5 text-slate-950" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h4 className="text-xs font-bold uppercase tracking-wider text-lime-400">
                                                Fuente Externa de Datos
                                            </h4>
                                            {/* <span className="rounded-full bg-lime-500/20 px-2 py-0.5 text-[10px] font-semibold text-lime-300 border border-lime-500/30">
                                                AUTO-REGISTRO / QR
                                            </span> */}
                                        </div>
                                        <p className="text-xs text-slate-200 mt-0.5 font-medium">
                                            Obtenga la información pre-registrada del huésped desde QR.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                                    <div className="flex items-center gap-1.5 bg-zinc-900/90 border border-lime-500/30 px-3 py-2 rounded-xl text-xs text-lime-300 font-semibold shadow-inner">
                                        <span className="text-slate-400 text-[11px] whitespace-nowrap">Pasajero:</span>
                                        <select
                                            value={selectedPerson ?? ''}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setSelectedPerson(val ? Number(val) : null);
                                            }}
                                            className="bg-zinc-800 text-lime-300 rounded-md px-2 py-1 text-xs font-bold outline-none cursor-pointer border border-lime-500/20 hover:border-lime-500/40 transition-colors"
                                        >
                                            <option value="" disabled className="bg-zinc-900 text-slate-400">
                                                Seleccione pasajero...
                                            </option>
                                            {Array.from({ length: Math.max(Number(persons) || 1, 1) }, (_, i) => i + 1).map((num) => (
                                                <option key={num} value={num} className="bg-zinc-900 text-slate-100">
                                                    #{num} {num === 1 ? '(Titular)' : ''}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <Button
                                        type="button"
                                        isLoading={isExternalLoading}
                                        onPress={getInfoHuesped}
                                        className={`flex-1 sm:flex-initial font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 ${selectedPerson
                                            ? 'bg-lime-500 hover:bg-lime-400 text-slate-950 shadow-lime-500/30'
                                            : 'bg-lime-500/50 hover:bg-lime-500/70 text-slate-950/80 shadow-none'
                                            }`}
                                    >
                                        <CloudArrowDownIcon className="w-4 h-4 text-slate-950" />
                                        <span>Obtener Datos Externos</span>
                                    </Button>
                                </div>
                            </div>

                            <form
                                id="newHuespedForm"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleSubmit(onSubmit)(e);
                                }}
                                className="flex flex-col gap-4"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                    {/* Tipo Huesped & Tipo Documento */}
                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <UserIcon className="w-4 h-4 text-lime-400" />
                                            Tipo de Huesped <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={control}
                                            name="tipoHuesped"
                                            render={({ field: { value, onChange } }) => (
                                                <div className="relative grid grid-cols-1">
                                                    <select
                                                        id="tipoHuesped"
                                                        className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3.5 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                        value={value || 'natural'}
                                                        onChange={onChange}
                                                    >
                                                        <option value="natural" className="bg-slate-900 text-slate-100">
                                                            Persona Natural
                                                        </option>
                                                        {/* <option value="empresa" className="bg-slate-900 text-slate-100">
                                                            Empresa / Jurídico
                                                        </option> */}
                                                    </select>
                                                    <ChevronDownIcon
                                                        aria-hidden="true"
                                                        className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-slate-400"
                                                    />
                                                </div>
                                            )}
                                        />
                                    </div>

                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <IdentificationIcon className="w-4 h-4 text-indigo-400" />
                                            Tipo de Documento <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={control}
                                            name="tipoDocumentoId"
                                            render={({ field: { value, onChange } }) => (
                                                <div className="relative grid grid-cols-1">
                                                    <select
                                                        id="tipoDocumentoIdModal"
                                                        className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3.5 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                        value={value || ''}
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

                                    {/* Número de Documento con botón Búsqueda */}
                                    <div className="md:col-span-12 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <IdentificationIcon className="w-4 h-4 text-purple-400" />
                                            Número de Documento <span className="text-rose-400">*</span>
                                        </label>
                                        <div className="flex items-center">
                                            <Controller
                                                control={control}
                                                name="numeroDocumento"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        type="text"
                                                        placeholder="Ej: 70654321"
                                                        className="w-full rounded-l-xl bg-slate-900 border border-r-0 border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                        value={value || ''}
                                                        onChange={(e) => {
                                                            const tipo = watch('tipoDocumentoId');
                                                            if (!tipo) {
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
                                                    const tipo = watch('tipoDocumentoId');
                                                    const num = watch('numeroDocumento');
                                                    searchDocument(tipo, num);
                                                }}
                                                className="flex items-center justify-center gap-1.5 rounded-r-xl bg-lime-600 hover:bg-lime-500 text-white px-4 py-2.5 text-sm font-semibold border border-lime-600 hover:border-lime-500 transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
                                            >
                                                <MagnifyingGlassIcon className="w-4 h-4" />
                                                <span className="text-xs">Buscar</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Nombre Completo */}
                                    <div className="md:col-span-12 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <UserIcon className="w-4 h-4 text-emerald-400" />
                                            Nombre Completo <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={control}
                                            name="nombreCompleto"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="text"
                                                    placeholder="Nombres y Apellidos completados"
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value || ''}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                        {errors.nombreCompleto && (
                                            <span className="text-xs text-rose-400">{errors.nombreCompleto.message}</span>
                                        )}
                                    </div>

                                    {/* Edad (Input) */}
                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <CalendarIcon className="w-4 h-4 text-amber-400" />
                                            Edad <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={control}
                                            name="edad"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={120}
                                                    placeholder="Ej: 30"
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value ?? ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        onChange(val === '' ? undefined : Number(val));
                                                    }}
                                                />
                                            )}
                                        />
                                    </div>

                                    {/* Género (Select: M y F únicamente) */}
                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <SparklesIcon className="w-4 h-4 text-teal-400" />
                                            Género <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={control}
                                            name="genero"
                                            render={({ field: { value, onChange } }) => (
                                                <div className="relative grid grid-cols-1">
                                                    <select
                                                        id="generoModal"
                                                        className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3.5 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                        value={value || 'M'}
                                                        onChange={onChange}
                                                    >
                                                        <option value="M" className="bg-slate-900 text-slate-100">
                                                            M - Masculino
                                                        </option>
                                                        <option value="F" className="bg-slate-900 text-slate-100">
                                                            F - Femenino
                                                        </option>
                                                        <option value="O" className="bg-slate-900 text-slate-100">
                                                            O - Otros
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

                                    {/* País & Teléfono */}
                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <GlobeAmericasIcon className="w-4 h-4 text-cyan-400" />
                                            Pais
                                        </label>
                                        <Controller
                                            control={control}
                                            name="pais"
                                            render={({ field: { value, onChange } }) => (
                                                <Autocomplete
                                                    size="sm"
                                                    placeholder="Seleccione país"
                                                    onSelectionChange={(val) => onChange(val ? String(val) : "")}
                                                    defaultItems={paises}
                                                    selectedKey={value || undefined}
                                                    classNames={{
                                                        base: 'bg-slate-900 text-slate-100 rounded-xl',
                                                    }}
                                                >
                                                    {(item) => (
                                                        <AutocompleteItem
                                                            key={item.id}
                                                            startContent={
                                                                <Avatar
                                                                    alt={item.nombre}
                                                                    className="w-5 h-5 shrink-0"
                                                                    src={`https://flagcdn.com/${item.id.toLowerCase()}.svg`}
                                                                />
                                                            }
                                                        >
                                                            {item.nombre}
                                                        </AutocompleteItem>
                                                    )}
                                                </Autocomplete>
                                            )}
                                        />
                                    </div>

                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <PhoneIcon className="w-4 h-4 text-sky-400" />
                                            Teléfono <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={control}
                                            name="telefono"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="tel"
                                                    placeholder="912345678"
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value || ''}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                        {errors.telefono && (
                                            <span className="text-xs text-rose-400">{errors.telefono.message}</span>
                                        )}
                                    </div>

                                    {/* Ciudad */}
                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <BuildingOffice2Icon className="w-4 h-4 text-amber-400" />
                                            Ciudad (Opcional)
                                        </label>
                                        <Controller
                                            control={control}
                                            name="ciudad"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="text"
                                                    placeholder="Ej: Cusco"
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value || ''}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                    </div>

                                    {/* Email & Dirección */}

                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <HomeIcon className="w-4 h-4 text-lime-400" />
                                            Dirección (Opcional)
                                        </label>
                                        <Controller
                                            control={control}
                                            name="direccion"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="text"
                                                    placeholder="Av. Principal 123"
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value || ''}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                    </div>

                                    {/* Información de Viaje y Procedencia */}
                                    <div className="md:col-span-12 pt-2 border-t border-slate-800/80 flex items-center gap-2">
                                        <span className="text-xs font-bold uppercase tracking-wider text-lime-400">
                                            Información de Viaje & Procedencia
                                        </span>
                                    </div>

                                    {/* Email */}
                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <EnvelopeIcon className="w-4 h-4 text-indigo-400" />
                                            Email (Opcional)
                                        </label>
                                        <Controller
                                            control={control}
                                            name="email"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="email"
                                                    placeholder="correo@ejemplo.com"
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                    </div>

                                    {/* Motivo de Viaje */}
                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <BriefcaseIcon className="w-4 h-4 text-teal-400" />
                                            Motivo de Viaje (Opcional)
                                        </label>
                                        <Controller
                                            control={control}
                                            name="motivoViaje"
                                            render={({ field: { value, onChange } }) => (
                                                <div className="relative grid grid-cols-1">
                                                    <select
                                                        id="motivoViajeModal"
                                                        className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3.5 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                        value={value || 'turismo'}
                                                        onChange={onChange}
                                                    >
                                                        <option value="turismo" className="bg-slate-900 text-slate-100">
                                                            Turismo / Vacaciones
                                                        </option>
                                                        <option value="negocios" className="bg-slate-900 text-slate-100">
                                                            Negocios / Trabajo
                                                        </option>
                                                        <option value="otro" className="bg-slate-900 text-slate-100">
                                                            Otro motivo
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

                                    {/* Procedencia */}
                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <MapPinIcon className="w-4 h-4 text-rose-400" />
                                            Procedencia (Opcional)
                                        </label>
                                        <Controller
                                            control={control}
                                            name="procedencia"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="text"
                                                    placeholder="Ej: Lima"
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value || ''}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                    </div>

                                    {/* Destino */}
                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <FlagIcon className="w-4 h-4 text-emerald-400" />
                                            Destino (Opcional)
                                        </label>
                                        <Controller
                                            control={control}
                                            name="destino"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="text"
                                                    placeholder="Ej: Machu Picchu"
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value || ''}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                    </div>

                                    {/* Medio de Transporte */}
                                    <div className="md:col-span-12 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <TruckIcon className="w-4 h-4 text-cyan-400" />
                                            Medio de Transporte (Opcional)
                                        </label>
                                        <Controller
                                            control={control}
                                            name="medioTransporte"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="text"
                                                    placeholder="Ej: Aéreo (Latam), Terrestre (Cruz del Sur), Auto particular..."
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value || ''}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                    </div>

                                    {/* Campo de Documento Adjunto (Imagen o PDF) */}
                                    <div className="md:col-span-12 flex flex-col gap-2">
                                        <div className="flex items-center justify-between">
                                            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                                <PaperClipIcon className="w-4 h-4 text-lime-400" />
                                                <span>Documento Adjunto (Imagen o PDF)</span>
                                                <span className="text-[11px] text-slate-500 font-normal">(Opcional)</span>
                                            </label>
                                            {fileInfo && (
                                                <span className="text-[11px] font-medium text-lime-400 flex items-center gap-1">
                                                    <CheckCircleIcon className="w-3.5 h-3.5" />
                                                    <span>Archivo cargado</span>
                                                </span>
                                            )}
                                        </div>

                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/png, image/jpeg, image/webp, image/jpg, application/pdf"
                                            className="hidden"
                                            onChange={handleFileInputChange}
                                        />

                                        <AnimatePresence mode="wait">
                                            {!fileInfo ? (
                                                <motion.div
                                                    key="dropzone"
                                                    initial={{ opacity: 0, y: 6 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -6 }}
                                                    transition={{ duration: 0.2 }}
                                                    onClick={() => fileInputRef.current?.click()}
                                                    onDragOver={handleDragOver}
                                                    onDragLeave={handleDragLeave}
                                                    onDrop={handleDrop}
                                                    className={`relative flex flex-col items-center justify-center w-full min-h-[120px] rounded-xl border-2 border-dashed transition-all duration-200 cursor-pointer p-4 text-center select-none ${isDragging
                                                        ? 'border-lime-500 bg-lime-500/15 scale-[1.01]'
                                                        : 'border-zinc-700/80 bg-zinc-900/60 hover:border-lime-500/60 hover:bg-zinc-900/90'
                                                        }`}
                                                >
                                                    <div className="p-2.5 rounded-xl bg-zinc-800 border border-zinc-700 text-slate-300 mb-2">
                                                        <PaperClipIcon className="w-5 h-5 text-lime-400" />
                                                    </div>
                                                    <p className="text-xs font-semibold text-slate-200">
                                                        Haga clic para adjuntar o arrastre un archivo aqui
                                                    </p>
                                                    <p className="text-[11px] text-slate-400 mt-0.5">
                                                        Formatos admitidos: PNG, JPG, WEBP o PDF (maximo 10MB)
                                                    </p>
                                                </motion.div>
                                            ) : (
                                                <motion.div
                                                    key="preview"
                                                    initial={{ opacity: 0, scale: 0.98 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.98 }}
                                                    transition={{ duration: 0.2 }}
                                                    className="rounded-xl border border-zinc-700/80 bg-zinc-900/80 p-3 flex items-center justify-between gap-3"
                                                >
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        {fileInfo.type === 'image' ? (
                                                            <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-zinc-700 shrink-0 bg-zinc-950 flex items-center justify-center">
                                                                {fileInfo.previewUrl ? (
                                                                    <img
                                                                        src={fileInfo.previewUrl}
                                                                        alt="Documento adjunto"
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <PhotoIcon className="w-5 h-5 text-slate-400" />
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <div className="w-12 h-12 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 shrink-0 flex flex-col items-center justify-center">
                                                                <DocumentTextIcon className="w-5 h-5 text-rose-400" />
                                                                <span className="text-[9px] font-bold tracking-wider uppercase mt-0.5">
                                                                    PDF
                                                                </span>
                                                            </div>
                                                        )}

                                                        <div className="flex flex-col min-w-0">
                                                            <span className="text-xs font-semibold text-slate-100 truncate">
                                                                {fileInfo.name}
                                                            </span>
                                                            <div className="flex items-center gap-2 mt-0.5">
                                                                <span className="text-[10px] font-medium text-slate-400 bg-zinc-950 px-2 py-0.5 rounded-md border border-zinc-800">
                                                                    {fileInfo.size}
                                                                </span>
                                                                <span className="text-[10px] font-semibold text-lime-400 uppercase tracking-wider">
                                                                    {fileInfo.type}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        {fileInfo.type === 'image' && fileInfo.previewUrl && (
                                                            <Button
                                                                isIconOnly
                                                                size="sm"
                                                                variant="flat"
                                                                className="rounded-lg bg-zinc-800 hover:bg-zinc-700 text-slate-200"
                                                                onPress={() => setShowFullImageModal(true)}
                                                                title="Ver imagen completa"
                                                            >
                                                                <EyeIcon className="w-4 h-4" />
                                                            </Button>
                                                        )}
                                                        {fileInfo.type === 'pdf' && fileInfo.previewUrl && (
                                                            <Button
                                                                size="sm"
                                                                variant="flat"
                                                                className="rounded-lg bg-zinc-800 hover:bg-zinc-700 text-slate-200 text-xs px-2.5"
                                                                onPress={() => window.open(fileInfo.previewUrl!, '_blank')}
                                                            >
                                                                <EyeIcon className="w-3.5 h-3.5 mr-1" />
                                                                <span>Abrir</span>
                                                            </Button>
                                                        )}
                                                        <Button
                                                            isIconOnly
                                                            size="sm"
                                                            variant="flat"
                                                            color="danger"
                                                            className="rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20"
                                                            onPress={removeAttachedFile}
                                                            title="Eliminar archivo"
                                                        >
                                                            <XMarkIcon className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>
                            </form>
                        </ModalBody>

                        <ModalFooter>
                            <Button
                                variant="flat"
                                color="danger"
                                className="rounded-xl font-medium"
                                onPress={handleResetAndClose}
                            >
                                Cancelar
                            </Button>
                            <Button
                                form="newHuespedForm"
                                type="button"
                                color="primary"
                                className="rounded-xl font-semibold shadow-lg shadow-lime-500/20"
                                onPress={() => {
                                    handleSubmit(onSubmit)();
                                }}
                            >
                                Guardar Huesped
                            </Button>
                        </ModalFooter>

                        {/* Lightbox / Modal de vista previa de imagen adjunta */}
                        {showFullImageModal && fileInfo?.previewUrl && (
                            <div
                                className="fixed inset-0 z-60 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
                                onClick={() => setShowFullImageModal(false)}
                            >
                                <div className="relative max-w-2xl max-h-[85vh] bg-zinc-900 p-2 rounded-2xl border border-zinc-700 shadow-2xl">
                                    <button
                                        type="button"
                                        onClick={() => setShowFullImageModal(false)}
                                        className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-zinc-800 border border-zinc-600 text-white flex items-center justify-center hover:bg-zinc-700 cursor-pointer shadow-md"
                                    >
                                        <XMarkIcon className="w-5 h-5" />
                                    </button>
                                    <img
                                        src={fileInfo.previewUrl}
                                        alt="Documento ampliado"
                                        className="max-h-[80vh] w-auto object-contain rounded-xl"
                                    />
                                </div>
                            </div>
                        )}
                    </>
                )}
            </ModalContent>
        </Modal>
    );
};

export default FormInfoNewHuesped;
