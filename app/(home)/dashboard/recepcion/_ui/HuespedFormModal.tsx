'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import {
    ChevronDownIcon,
    CloudArrowDownIcon,
    DocumentTextIcon,
    EyeIcon,
    MagnifyingGlassIcon,
    PaperClipIcon,
    PhotoIcon,
    UserIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { TipoDocumento, Pais } from '@/interfaces';
import { newHuespedSchema } from '@/types/new-huesped-schema';
import { getInfoDocumento } from '@/server/actions/get-info-reservante';
import { getTemporalHuespedByPersonAction } from '@/server/actions/hospedaje/get-temporal-huesped-action';

export interface HuespedFormModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    tiposDocumento: TipoDocumento[];
    paises: Pais[];
    append: (data: z.input<typeof newHuespedSchema>) => void;
    roomId?: string;
    token?: string;
    persons?: number;
    subtitle?: string;
    theme?: 'dark' | 'light';
}

interface AttachedFileInfo {
    name: string;
    size: string;
    type: 'image' | 'pdf';
    previewUrl: string | null;
}

const CONTROL_BASE_CLASS =
    'h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 text-sm text-zinc-100 placeholder:text-zinc-400 outline-none focus:border-zinc-400 transition-colors';

const SELECT_BASE_CLASS =
    'col-start-1 row-start-1 h-10 w-full appearance-none rounded-lg border border-zinc-700 bg-zinc-900 pl-3 pr-8 text-sm text-zinc-100 outline-none focus:border-zinc-400 transition-colors';

const LABEL_CLASS = 'text-xs font-medium text-zinc-300';

const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const isPassportDocumentType = (nombre?: string | null): boolean => {
    if (!nombre) return false;
    return /pasaporte|passport/i.test(nombre.trim());
};

export default function HuespedFormModal({
    isOpen,
    onOpenChange,
    tiposDocumento,
    paises,
    append,
    roomId,
    token,
    persons,
    subtitle = 'Complete los datos del huésped para incluirlo en el registro.',
    theme = 'dark',
}: HuespedFormModalProps) {
    const isLight = theme === 'light';
    const controlClass = isLight
        ? 'h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 outline-none hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 transition-colors'
        : CONTROL_BASE_CLASS;
    const selectClass = isLight
        ? 'col-start-1 row-start-1 h-10 w-full appearance-none rounded-md border border-zinc-300 bg-white pl-3 pr-8 text-sm text-zinc-950 outline-none hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 transition-colors cursor-pointer'
        : SELECT_BASE_CLASS;
    const labelClass = isLight ? 'text-sm font-medium text-zinc-800' : LABEL_CLASS;
    const optionClass = isLight ? 'bg-white text-zinc-950' : 'bg-zinc-950 text-zinc-100';
    const optionMutedClass = isLight ? 'bg-white text-zinc-500' : 'bg-zinc-950 text-zinc-400';
    const reqStarClass = isLight ? 'text-rose-700' : 'text-rose-400';
    const errTextClass = isLight ? 'text-xs text-rose-700' : 'text-xs text-rose-400';
    const sectionDividerClass = isLight ? 'pt-4 border-t border-zinc-200 space-y-3.5' : 'pt-4 border-t border-zinc-800 space-y-3.5';
    const sectionHeadingClass = isLight ? 'text-sm font-semibold text-zinc-950' : 'text-sm font-semibold text-zinc-100';
    const chevronClass = isLight
        ? 'pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-zinc-500'
        : 'pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-zinc-400';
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
            fechaIngresoPais: undefined,
            telefono: '',
            email: '',
            direccion: '',
            pais: '',
            paisResidencia: '',
            ciudad: '',
            procedencia: '',
            motivoViaje: 'turismo',
            destino: '',
            medioTransporte: '',
            saldo: 0,
            documentoAdjunto: undefined,
        },
    });

    const selectedTipoDocumentoId = watch('tipoDocumentoId');

    const peruPais = useMemo(
        () =>
            paises.find(
                (p) =>
                    p.id.toLowerCase() === 'pe' ||
                    p.nombre.toLowerCase().includes('perú') ||
                    p.nombre.toLowerCase().includes('peru')
            ),
        [paises]
    );

    const selectedDocName = useMemo(() => {
        if (!selectedTipoDocumentoId) return '';
        const selectedDoc = tiposDocumento.find((tipo) => tipo.id === selectedTipoDocumentoId);
        return (selectedDoc?.nombre ?? '').trim().toLowerCase();
    }, [selectedTipoDocumentoId, tiposDocumento]);

    const isPasaporte = isPassportDocumentType(selectedDocName);

    const isPeruLockedDoc =
        selectedDocName === 'dni' ||
        selectedDocName.includes('extranj') ||
        selectedDocName.includes('extrang') ||
        selectedDocName === 'ce';

    const isCountryFieldsDisabled = !selectedTipoDocumentoId || !isPasaporte;

    const handleTipoDocumentoChange = (newDocId: string) => {
        const selectedDoc = tiposDocumento.find((tipo) => tipo.id === newDocId);
        const docName = (selectedDoc?.nombre ?? '').trim().toLowerCase();
        const nextIsPeruLocked =
            docName === 'dni' ||
            docName.includes('extranj') ||
            docName.includes('extrang') ||
            docName === 'ce';
        const nextIsPasaporte = isPassportDocumentType(docName);

        if (nextIsPeruLocked && peruPais) {
            setValue('pais', peruPais.id, { shouldValidate: true });
            setValue('paisResidencia', peruPais.id, { shouldValidate: true });
        } else if (nextIsPasaporte) {
            if (isPeruLockedDoc) {
                setValue('pais', '', { shouldValidate: false });
                setValue('paisResidencia', '', { shouldValidate: false });
            }
        } else {
            setValue('pais', '', { shouldValidate: false });
            setValue('paisResidencia', '', { shouldValidate: false });
        }
    };

    useEffect(() => {
        if (!isPasaporte) {
            setValue('fechaIngresoPais', undefined, { shouldValidate: true });
        }
    }, [isPasaporte, setValue]);

    const processSelectedFile = (file: File) => {
        const isImage = file.type.startsWith('image/');
        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

        if (!isImage && !isPdf) {
            addToast({
                title: 'Formato no soportado',
                description: 'Solo se permiten imágenes (PNG, JPG, WEBP) o archivos PDF.',
                color: 'warning',
            });
            return;
        }

        const MAX_BYTES = 10 * 1024 * 1024;
        if (file.size > MAX_BYTES) {
            addToast({
                title: 'Archivo demasiado grande',
                description: 'El archivo no debe superar los 10 MB.',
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
                    previewUrl,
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
                description: 'Debe seleccionar un tipo de documento e ingresar el número antes de buscar.',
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
                    const resData = response.data as Record<string, unknown>;
                    if (resData.edad) setValue('edad', Number(resData.edad));
                    if (resData.genero && ['M', 'F', 'O'].includes(String(resData.genero))) {
                        setValue('genero', resData.genero as 'M' | 'F' | 'O');
                    }
                    if (resData.ciudad) setValue('ciudad', String(resData.ciudad));
                    if (resData.procedencia) setValue('procedencia', String(resData.procedencia));
                    if (resData.destino) setValue('destino', String(resData.destino));
                    if (resData.medioTransporte) setValue('medioTransporte', String(resData.medioTransporte));
                    if (
                        resData.motivoViaje &&
                        ['turismo', 'negocios', 'otro'].includes(String(resData.motivoViaje))
                    ) {
                        setValue('motivoViaje', resData.motivoViaje as 'turismo' | 'negocios' | 'otro');
                    }
                }
                addToast({
                    title: 'Búsqueda exitosa',
                    description: 'Información cargada correctamente.',
                    color: 'success',
                });
            } else {
                addToast({
                    title: 'Sin resultados',
                    description: 'No se encontró información para el documento.',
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
        append({
            ...data,
            fechaIngresoPais: isPasaporte && data.fechaIngresoPais ? data.fechaIngresoPais : undefined,
        });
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
                roomId,
                token: token || undefined,
            });

            if (response && response.ok && response.data) {
                const data = response.data;

                setValue('tipoHuesped', 'natural', { shouldValidate: true });

                if (data.tipoDocumentoId) {
                    const matchedTipo = tiposDocumento.find(
                        (t) =>
                            t.id === data.tipoDocumentoId ||
                            t.nombre.toLowerCase() === data.tipoDocumentoId.toLowerCase()
                    );
                    setValue('tipoDocumentoId', matchedTipo ? matchedTipo.id : data.tipoDocumentoId, {
                        shouldValidate: true,
                    });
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
                        (p) =>
                            p.id.toLowerCase() === data.pais.toLowerCase() ||
                            p.nombre.toLowerCase() === data.pais.toLowerCase()
                    );
                    setValue('pais', matchedPais ? matchedPais.id : data.pais, { shouldValidate: true });
                }

                if (data.paisResidencia) {
                    const matchedPaisResidencia = paises.find(
                        (p) =>
                            p.id.toLowerCase() === data.paisResidencia.toLowerCase() ||
                            p.nombre.toLowerCase() === data.paisResidencia.toLowerCase()
                    );
                    setValue(
                        'paisResidencia',
                        matchedPaisResidencia ? matchedPaisResidencia.id : data.paisResidencia,
                        { shouldValidate: true }
                    );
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
                        setValue('motivoViaje', motivo as 'turismo' | 'negocios' | 'otro', {
                            shouldValidate: true,
                        });
                    }
                }

                if (data.documentoAdjunto) {
                    const isPdf =
                        data.documentoAdjunto.toLowerCase().endsWith('.pdf') ||
                        data.documentoAdjunto.includes('application/pdf');
                    setFileInfo({
                        name: isPdf
                            ? `documento_pasajero_${selectedPerson}.pdf`
                            : `documento_pasajero_${selectedPerson}.jpg`,
                        size: 'Adjunto QR',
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
                    description:
                        response?.msg || `No se encontró información temporal para el pasajero #${selectedPerson}.`,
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
            size="3xl"
            placement="center"
            backdrop="opaque"
            classNames={{
                backdrop: isLight ? 'bg-zinc-950/35' : 'bg-black/75',
                base: isLight
                    ? 'light-form bg-white border border-zinc-200 text-zinc-950 shadow-lg rounded-lg overflow-hidden' // taste-skill-ignore
                    : 'bg-zinc-950 border border-zinc-800 text-zinc-100 shadow-xl rounded-xl overflow-hidden', // taste-skill-ignore
                header: isLight
                    ? 'border-b border-zinc-200 bg-zinc-50/70 px-6 py-4'
                    : 'border-b border-zinc-800 bg-zinc-950 px-6 py-4',
                body: 'px-6 py-5 max-h-[80vh] overflow-y-auto',
                footer: isLight
                    ? 'border-t border-zinc-200 bg-zinc-50/70 px-6 py-3.5'
                    : 'border-t border-zinc-800 bg-zinc-950 px-6 py-3.5',
                closeButton: isLight
                    ? 'text-zinc-500 hover:text-zinc-950 hover:bg-zinc-200/70'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800',
            }}
        >
            <ModalContent>
                {() => (
                    <>
                        {loading && (
                            <div
                                className={
                                    isLight
                                        ? 'absolute inset-0 bg-white/85 z-50 flex items-center justify-center flex-col gap-2'
                                        : 'absolute inset-0 bg-zinc-950/80 z-50 flex items-center justify-center flex-col gap-2'
                                }
                            >
                                <Spinner size="lg" color="default" />
                                <span
                                    className={
                                        isLight
                                            ? 'text-sm font-medium text-zinc-800'
                                            : 'text-sm font-medium text-zinc-200'
                                    }
                                >
                                    Consultando documento...
                                </span>
                            </div>
                        )}

                        <ModalHeader className="flex items-center gap-3">
                            <div
                                className={
                                    isLight
                                        ? 'size-9 rounded-md border border-zinc-200 bg-white text-zinc-600 flex items-center justify-center shrink-0'
                                        : 'size-9 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 flex items-center justify-center shrink-0'
                                }
                            >
                                <UserIcon className="size-4" />
                            </div>
                            <div>
                                <h2
                                    className={
                                        isLight
                                            ? 'text-base sm:text-lg font-semibold tracking-tight text-zinc-950'
                                            : 'text-base sm:text-lg font-semibold tracking-tight text-zinc-100'
                                    }
                                >
                                    Registrar nuevo huésped
                                </h2>
                                <p
                                    className={
                                        isLight
                                            ? 'text-xs text-zinc-600 font-normal mt-0.5'
                                            : 'text-xs text-zinc-400 font-normal mt-0.5'
                                    }
                                >
                                    {subtitle}
                                </p>
                            </div>
                        </ModalHeader>

                        <ModalBody className="space-y-5">
                            {Boolean(roomId) && (
                                <section
                                    aria-label="Importar datos desde código QR"
                                    className={
                                        isLight
                                            ? 'rounded-lg border border-zinc-200 bg-zinc-50/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3'
                                            : 'rounded-lg border border-zinc-800 bg-zinc-900/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3'
                                    }
                                >
                                    <div className="min-w-0">
                                        <h3
                                            className={
                                                isLight
                                                    ? 'text-sm font-medium text-zinc-950'
                                                    : 'text-sm font-medium text-zinc-100'
                                            }
                                        >
                                            Pre-cargar desde registro QR
                                        </h3>
                                        <p
                                            className={
                                                isLight
                                                    ? 'text-xs text-zinc-600 mt-0.5'
                                                    : 'text-xs text-zinc-400 mt-0.5'
                                            }
                                        >
                                            Importa los datos enviados por el pasajero desde su dispositivo.
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        <div className="relative grid grid-cols-1">
                                            <select
                                                aria-label="Seleccionar número de pasajero"
                                                value={selectedPerson ?? ''}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setSelectedPerson(val ? Number(val) : null);
                                                }}
                                                className={
                                                    isLight
                                                        ? 'col-start-1 row-start-1 h-9 appearance-none rounded-md border border-zinc-300 bg-white pl-3 pr-8 text-xs font-medium text-zinc-950 tabular-nums outline-none focus:border-zinc-900 cursor-pointer'
                                                        : 'col-start-1 row-start-1 h-9 appearance-none rounded-lg border border-zinc-700 bg-zinc-950 pl-3 pr-8 text-xs font-medium text-zinc-100 tabular-nums outline-none focus:border-zinc-400 cursor-pointer'
                                                }
                                            >
                                                <option value="" disabled className={optionMutedClass}>
                                                    Pasajero...
                                                </option>
                                                {Array.from(
                                                    { length: Math.max(Number(persons) || 1, 1) },
                                                    (_, i) => i + 1
                                                ).map((num) => (
                                                    <option key={num} value={num} className={optionClass}>
                                                        #{num} {num === 1 ? '(Titular)' : ''}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDownIcon
                                                aria-hidden="true"
                                                className={
                                                    isLight
                                                        ? 'pointer-events-none col-start-1 row-start-1 mr-2.5 size-3.5 self-center justify-self-end text-zinc-500'
                                                        : 'pointer-events-none col-start-1 row-start-1 mr-2.5 size-3.5 self-center justify-self-end text-zinc-400'
                                                }
                                            />
                                        </div>

                                        <Button
                                            type="button"
                                            size="sm"
                                            isLoading={isExternalLoading}
                                            onPress={getInfoHuesped}
                                            className={
                                                isLight
                                                    ? 'h-9 rounded-md border border-zinc-300 bg-white px-3.5 text-xs font-medium text-zinc-900 hover:bg-zinc-100 transition-colors'
                                                    : 'h-9 rounded-lg border border-zinc-700 bg-zinc-800 px-3.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700 transition-colors'
                                            }
                                        >
                                            {!isExternalLoading && (
                                                <CloudArrowDownIcon
                                                    className={
                                                        isLight
                                                            ? 'size-4 text-zinc-600'
                                                            : 'size-4 text-zinc-300'
                                                    }
                                                />
                                            )}
                                            <span>Obtener datos</span>
                                        </Button>
                                    </div>
                                </section>
                            )}

                            <form
                                id="newHuespedForm"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleSubmit(onSubmit)(e);
                                }}
                                className="space-y-5"
                            >
                                {/* Sección 1: Identificación y datos personales */}
                                <section className="space-y-3.5">
                                    <h3 className={sectionHeadingClass}>
                                        Identificación y datos personales
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                        <div className="md:col-span-6 flex flex-col gap-1.5">
                                            <label htmlFor="tipoHuesped" className={labelClass}>
                                                Tipo de huésped <span className={reqStarClass}>*</span>
                                            </label>
                                            <Controller
                                                control={control}
                                                name="tipoHuesped"
                                                render={({ field: { value, onChange } }) => (
                                                    <div className="relative grid grid-cols-1">
                                                        <select
                                                            id="tipoHuesped"
                                                            className={selectClass}
                                                            value={value || 'natural'}
                                                            onChange={onChange}
                                                        >
                                                            <option value="natural" className={optionClass}>
                                                                Persona natural
                                                            </option>
                                                        </select>
                                                        <ChevronDownIcon
                                                            aria-hidden="true"
                                                            className={chevronClass}
                                                        />
                                                    </div>
                                                )}
                                            />
                                        </div>

                                        <div className="md:col-span-6 flex flex-col gap-1.5">
                                            <label htmlFor="tipoDocumentoIdModal" className={labelClass}>
                                                Tipo de documento <span className={reqStarClass}>*</span>
                                            </label>
                                            <Controller
                                                control={control}
                                                name="tipoDocumentoId"
                                                render={({ field: { value, onChange } }) => (
                                                    <div className="relative grid grid-cols-1">
                                                        <select
                                                            id="tipoDocumentoIdModal"
                                                            className={selectClass}
                                                            value={value || ''}
                                                            onChange={(e) => {
                                                                const newDocId = e.target.value;
                                                                onChange(newDocId);
                                                                handleTipoDocumentoChange(newDocId);
                                                            }}
                                                        >
                                                            <option value="" disabled className={optionMutedClass}>
                                                                Seleccione documento...
                                                            </option>
                                                            {tiposDocumento
                                                                .filter((tipo) => tipo.nombre.trim().toUpperCase() !== 'RUC')
                                                                .map((tipo) => (
                                                                    <option
                                                                        key={tipo.id}
                                                                        value={tipo.id}
                                                                        className={optionClass}
                                                                    >
                                                                        {tipo.nombre}
                                                                    </option>
                                                                ))}
                                                        </select>
                                                        <ChevronDownIcon
                                                            aria-hidden="true"
                                                            className={chevronClass}
                                                        />
                                                    </div>
                                                )}
                                            />
                                            {errors.tipoDocumentoId && (
                                                <span className={errTextClass}>
                                                    {errors.tipoDocumentoId.message}
                                                </span>
                                            )}
                                        </div>

                                        {/* Número de documento + botón de consulta unido */}
                                        <div className="md:col-span-12 flex flex-col gap-1.5">
                                            <label htmlFor="numeroDocumentoModal" className={labelClass}>
                                                Número de documento <span className={reqStarClass}>*</span>
                                            </label>
                                            <div className="flex items-stretch">
                                                <Controller
                                                    control={control}
                                                    name="numeroDocumento"
                                                    render={({ field: { value, onChange } }) => (
                                                        <input
                                                            id="numeroDocumentoModal"
                                                            type="text"
                                                            placeholder={
                                                                isPasaporte
                                                                    ? 'Ej: PA1234567'
                                                                    : 'Ej: 70654321'
                                                            }
                                                            className={
                                                                isLight
                                                                    ? 'h-10 w-full rounded-l-md border border-r-0 border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 tabular-nums outline-none hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:z-10 transition-colors'
                                                                    : 'h-10 w-full rounded-l-lg border border-r-0 border-zinc-700 bg-zinc-900 px-3 text-sm text-zinc-100 placeholder:text-zinc-400 tabular-nums outline-none focus:border-zinc-400 transition-colors'
                                                            }
                                                            value={value || ''}
                                                            onChange={(e) => onChange(e.target.value)}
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
                                                    className={
                                                        isLight
                                                            ? 'inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-r-md border border-zinc-300 bg-zinc-50 px-4 text-xs font-medium text-zinc-900 hover:bg-zinc-100 hover:border-zinc-400 transition-colors cursor-pointer'
                                                            : 'inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-r-lg border border-zinc-700 bg-zinc-800 px-4 text-xs font-medium text-zinc-100 hover:bg-zinc-700 transition-colors cursor-pointer'
                                                    }
                                                >
                                                    <MagnifyingGlassIcon
                                                        className={
                                                            isLight
                                                                ? 'size-4 text-zinc-600'
                                                                : 'size-4 text-zinc-300'
                                                        }
                                                    />
                                                    <span>Buscar</span>
                                                </button>
                                            </div>
                                            {errors.numeroDocumento && (
                                                <span className={errTextClass}>
                                                    {errors.numeroDocumento.message}
                                                </span>
                                            )}
                                        </div>

                                        <div className="md:col-span-12 flex flex-col gap-1.5">
                                            <label htmlFor="nombreCompletoModal" className={labelClass}>
                                                Nombre completo <span className={reqStarClass}>*</span>
                                            </label>
                                            <Controller
                                                control={control}
                                                name="nombreCompleto"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        id="nombreCompletoModal"
                                                        type="text"
                                                        placeholder="Nombres y apellidos"
                                                        className={controlClass}
                                                        value={value || ''}
                                                        onChange={onChange}
                                                    />
                                                )}
                                            />
                                            {errors.nombreCompleto && (
                                                <span className={errTextClass}>
                                                    {errors.nombreCompleto.message}
                                                </span>
                                            )}
                                        </div>

                                        <div
                                            className={
                                                isPasaporte
                                                    ? 'md:col-span-4 flex flex-col gap-1.5'
                                                    : 'md:col-span-6 flex flex-col gap-1.5'
                                            }
                                        >
                                            <label htmlFor="edadModal" className={labelClass}>
                                                Edad <span className={reqStarClass}>*</span>
                                            </label>
                                            <Controller
                                                control={control}
                                                name="edad"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        id="edadModal"
                                                        type="number"
                                                        min={0}
                                                        max={120}
                                                        placeholder="Ej: 30"
                                                        className={`${controlClass} tabular-nums`}
                                                        value={value ?? ''}
                                                        onChange={(e) => {
                                                            const val = e.target.value;
                                                            onChange(val === '' ? undefined : Number(val));
                                                        }}
                                                    />
                                                )}
                                            />
                                        </div>

                                        <div
                                            className={
                                                isPasaporte
                                                    ? 'md:col-span-4 flex flex-col gap-1.5'
                                                    : 'md:col-span-6 flex flex-col gap-1.5'
                                            }
                                        >
                                            <label htmlFor="generoModal" className={labelClass}>
                                                Género <span className={reqStarClass}>*</span>
                                            </label>
                                            <Controller
                                                control={control}
                                                name="genero"
                                                render={({ field: { value, onChange } }) => (
                                                    <div className="relative grid grid-cols-1">
                                                        <select
                                                            id="generoModal"
                                                            className={selectClass}
                                                            value={value || 'M'}
                                                            onChange={onChange}
                                                        >
                                                            <option value="M" className={optionClass}>
                                                                M - Masculino
                                                            </option>
                                                            <option value="F" className={optionClass}>
                                                                F - Femenino
                                                            </option>
                                                            <option value="O" className={optionClass}>
                                                                O - Otros
                                                            </option>
                                                        </select>
                                                        <ChevronDownIcon
                                                            aria-hidden="true"
                                                            className={chevronClass}
                                                        />
                                                    </div>
                                                )}
                                            />
                                        </div>

                                        {isPasaporte && (
                                            <div className="md:col-span-4 flex flex-col gap-1.5">
                                                <label htmlFor="fechaIngresoPaisModal" className={labelClass}>
                                                    Fecha de ingreso al país
                                                </label>
                                                <Controller
                                                    control={control}
                                                    name="fechaIngresoPais"
                                                    render={({ field: { value, onChange } }) => (
                                                        <input
                                                            id="fechaIngresoPaisModal"
                                                            type="date"
                                                            className={`${controlClass} tabular-nums ${isLight ? '' : 'scheme-dark'}`}
                                                            value={value || ''}
                                                            onChange={(e) =>
                                                                onChange(e.target.value || undefined)
                                                            }
                                                        />
                                                    )}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </section>

                                {/* Sección 2: Contacto y ubicación */}
                                <section className={sectionDividerClass}>
                                    <h3 className={sectionHeadingClass}>
                                        Contacto y ubicación
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                        <div className="md:col-span-6 flex flex-col gap-1.5">
                                            <label className={labelClass}>País del pasaporte</label>
                                            <Controller
                                                control={control}
                                                name="pais"
                                                render={({ field: { value, onChange } }) => (
                                                    <Autocomplete
                                                        aria-label="País del pasaporte"
                                                        size="sm"
                                                        isDisabled={isCountryFieldsDisabled}
                                                        isClearable={!isCountryFieldsDisabled}
                                                        placeholder="Seleccione país del pasaporte"
                                                        onSelectionChange={(val) => {
                                                            if (isCountryFieldsDisabled) return;
                                                            onChange(val ? String(val) : '');
                                                        }}
                                                        defaultItems={paises}
                                                        selectedKey={value || null}
                                                        inputProps={{
                                                            classNames: {
                                                                inputWrapper: isCountryFieldsDisabled
                                                                    ? isLight
                                                                        ? 'h-10 min-h-10 rounded-md border border-zinc-200 bg-zinc-100 shadow-none px-3 cursor-not-allowed'
                                                                        : 'h-10 min-h-10 rounded-lg border border-zinc-800 bg-zinc-900/60 shadow-none px-3 cursor-not-allowed'
                                                                    : isLight
                                                                        ? 'h-10 min-h-10 rounded-md border border-zinc-300 bg-white data-[hover=true]:bg-white group-data-[focus=true]:bg-white group-data-[focus=true]:border-zinc-900 shadow-none px-3'
                                                                        : 'h-10 min-h-10 rounded-lg border border-zinc-700 bg-zinc-900 data-[hover=true]:bg-zinc-900 group-data-[focus=true]:bg-zinc-900 group-data-[focus=true]:border-zinc-400 shadow-none px-3',
                                                                input: isCountryFieldsDisabled
                                                                    ? isLight
                                                                        ? 'text-sm text-zinc-700 placeholder:text-zinc-500 cursor-not-allowed'
                                                                        : 'text-sm text-zinc-400 placeholder:text-zinc-500 cursor-not-allowed'
                                                                    : isLight
                                                                        ? 'text-sm text-zinc-950 placeholder:text-zinc-500'
                                                                        : 'text-sm text-zinc-100 placeholder:text-zinc-400',
                                                            },
                                                        }}
                                                        popoverProps={{
                                                            classNames: {
                                                                content: isLight
                                                                    ? 'bg-white border border-zinc-200 text-zinc-950'
                                                                    : 'bg-zinc-950 border border-zinc-800 text-zinc-100',
                                                            },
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
                                            <label className={labelClass}>País de residencia</label>
                                            <Controller
                                                control={control}
                                                name="paisResidencia"
                                                render={({ field: { value, onChange } }) => (
                                                    <Autocomplete
                                                        aria-label="País de residencia"
                                                        size="sm"
                                                        isDisabled={isCountryFieldsDisabled}
                                                        isClearable={!isCountryFieldsDisabled}
                                                        placeholder="Seleccione país de residencia"
                                                        onSelectionChange={(val) => {
                                                            if (isCountryFieldsDisabled) return;
                                                            onChange(val ? String(val) : '');
                                                        }}
                                                        defaultItems={paises}
                                                        selectedKey={value || null}
                                                        inputProps={{
                                                            classNames: {
                                                                inputWrapper: isCountryFieldsDisabled
                                                                    ? isLight
                                                                        ? 'h-10 min-h-10 rounded-md border border-zinc-200 bg-zinc-100 shadow-none px-3 cursor-not-allowed'
                                                                        : 'h-10 min-h-10 rounded-lg border border-zinc-800 bg-zinc-900/60 shadow-none px-3 cursor-not-allowed'
                                                                    : isLight
                                                                        ? 'h-10 min-h-10 rounded-md border border-zinc-300 bg-white data-[hover=true]:bg-white group-data-[focus=true]:bg-white group-data-[focus=true]:border-zinc-900 shadow-none px-3'
                                                                        : 'h-10 min-h-10 rounded-lg border border-zinc-700 bg-zinc-900 data-[hover=true]:bg-zinc-900 group-data-[focus=true]:bg-zinc-900 group-data-[focus=true]:border-zinc-400 shadow-none px-3',
                                                                input: isCountryFieldsDisabled
                                                                    ? isLight
                                                                        ? 'text-sm text-zinc-700 placeholder:text-zinc-500 cursor-not-allowed'
                                                                        : 'text-sm text-zinc-400 placeholder:text-zinc-500 cursor-not-allowed'
                                                                    : isLight
                                                                        ? 'text-sm text-zinc-950 placeholder:text-zinc-500'
                                                                        : 'text-sm text-zinc-100 placeholder:text-zinc-400',
                                                            },
                                                        }}
                                                        popoverProps={{
                                                            classNames: {
                                                                content: isLight
                                                                    ? 'bg-white border border-zinc-200 text-zinc-950'
                                                                    : 'bg-zinc-950 border border-zinc-800 text-zinc-100',
                                                            },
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
                                            <label htmlFor="telefonoModal" className={labelClass}>
                                                Teléfono <span className={reqStarClass}>*</span>
                                            </label>
                                            <Controller
                                                control={control}
                                                name="telefono"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        id="telefonoModal"
                                                        type="tel"
                                                        placeholder="912345678"
                                                        className={`${controlClass} tabular-nums`}
                                                        value={value || ''}
                                                        onChange={onChange}
                                                    />
                                                )}
                                            />
                                            {errors.telefono && (
                                                <span className={errTextClass}>
                                                    {errors.telefono.message}
                                                </span>
                                            )}
                                        </div>

                                        <div className="md:col-span-6 flex flex-col gap-1.5">
                                            <label htmlFor="emailModal" className={labelClass}>
                                                Email
                                            </label>
                                            <Controller
                                                control={control}
                                                name="email"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        id="emailModal"
                                                        type="email"
                                                        placeholder="correo@ejemplo.com"
                                                        className={controlClass}
                                                        value={value || ''}
                                                        onChange={onChange}
                                                    />
                                                )}
                                            />
                                            {errors.email && (
                                                <span className={errTextClass}>
                                                    {errors.email.message}
                                                </span>
                                            )}
                                        </div>

                                        <div className="md:col-span-4 flex flex-col gap-1.5">
                                            <label htmlFor="ciudadModal" className={labelClass}>
                                                Ciudad
                                            </label>
                                            <Controller
                                                control={control}
                                                name="ciudad"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        id="ciudadModal"
                                                        type="text"
                                                        placeholder="Ej: Cusco"
                                                        className={controlClass}
                                                        value={value || ''}
                                                        onChange={onChange}
                                                    />
                                                )}
                                            />
                                        </div>

                                        <div className="md:col-span-8 flex flex-col gap-1.5">
                                            <label htmlFor="direccionModal" className={labelClass}>
                                                Dirección
                                            </label>
                                            <Controller
                                                control={control}
                                                name="direccion"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        id="direccionModal"
                                                        type="text"
                                                        placeholder="Av. Principal 123"
                                                        className={controlClass}
                                                        value={value || ''}
                                                        onChange={onChange}
                                                    />
                                                )}
                                            />
                                        </div>
                                    </div>
                                </section>

                                {/* Sección 3: Datos de viaje */}
                                <section className={sectionDividerClass}>
                                    <h3 className={sectionHeadingClass}>Datos de viaje</h3>

                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                        <div className="md:col-span-6 flex flex-col gap-1.5">
                                            <label htmlFor="motivoViajeModal" className={labelClass}>
                                                Motivo de viaje
                                            </label>
                                            <Controller
                                                control={control}
                                                name="motivoViaje"
                                                render={({ field: { value, onChange } }) => (
                                                    <div className="relative grid grid-cols-1">
                                                        <select
                                                            id="motivoViajeModal"
                                                            className={selectClass}
                                                            value={value || 'turismo'}
                                                            onChange={onChange}
                                                        >
                                                            <option value="turismo" className={optionClass}>
                                                                Turismo / Vacaciones
                                                            </option>
                                                            <option value="negocios" className={optionClass}>
                                                                Negocios / Trabajo
                                                            </option>
                                                            <option value="otro" className={optionClass}>
                                                                Otro motivo
                                                            </option>
                                                        </select>
                                                        <ChevronDownIcon
                                                            aria-hidden="true"
                                                            className={chevronClass}
                                                        />
                                                    </div>
                                                )}
                                            />
                                        </div>

                                        <div className="md:col-span-6 flex flex-col gap-1.5">
                                            <label htmlFor="medioTransporteModal" className={labelClass}>
                                                Medio de transporte
                                            </label>
                                            <Controller
                                                control={control}
                                                name="medioTransporte"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        id="medioTransporteModal"
                                                        type="text"
                                                        placeholder="Ej: Aéreo, terrestre, auto..."
                                                        className={controlClass}
                                                        value={value || ''}
                                                        onChange={onChange}
                                                    />
                                                )}
                                            />
                                        </div>

                                        <div className="md:col-span-6 flex flex-col gap-1.5">
                                            <label htmlFor="procedenciaModal" className={labelClass}>
                                                Procedencia
                                            </label>
                                            <Controller
                                                control={control}
                                                name="procedencia"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        id="procedenciaModal"
                                                        type="text"
                                                        placeholder="Ej: Lima"
                                                        className={controlClass}
                                                        value={value || ''}
                                                        onChange={onChange}
                                                    />
                                                )}
                                            />
                                        </div>

                                        <div className="md:col-span-6 flex flex-col gap-1.5">
                                            <label htmlFor="destinoModal" className={labelClass}>
                                                Destino
                                            </label>
                                            <Controller
                                                control={control}
                                                name="destino"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        id="destinoModal"
                                                        type="text"
                                                        placeholder="Ej: Machu Picchu"
                                                        className={controlClass}
                                                        value={value || ''}
                                                        onChange={onChange}
                                                    />
                                                )}
                                            />
                                        </div>
                                    </div>
                                </section>

                                {/* Sección 4: Documento adjunto */}
                                <section className={isLight ? 'pt-4 border-t border-zinc-200 space-y-2.5' : 'pt-4 border-t border-zinc-800 space-y-2.5'}>
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className={sectionHeadingClass}>
                                            Documento adjunto
                                        </h3>
                                        <span className={isLight ? 'text-xs text-zinc-500' : 'text-xs text-zinc-400'}>
                                            Opcional · PNG, JPG, WEBP o PDF (máx. 10 MB)
                                        </span>
                                    </div>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/png, image/jpeg, image/webp, image/jpg, application/pdf"
                                        className="hidden"
                                        onChange={handleFileInputChange}
                                    />

                                    {!fileInfo ? (
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => fileInputRef.current?.click()}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    fileInputRef.current?.click();
                                                }
                                            }}
                                            onDragOver={handleDragOver}
                                            onDragLeave={handleDragLeave}
                                            onDrop={handleDrop}
                                            className={`flex flex-col items-center justify-center w-full min-h-[104px] rounded-lg border border-dashed transition-colors cursor-pointer px-4 py-5 text-center select-none ${isLight
                                                    ? isDragging
                                                        ? 'border-zinc-900 bg-zinc-100'
                                                        : 'border-zinc-300 bg-zinc-50/70 hover:border-zinc-400 hover:bg-zinc-50'
                                                    : isDragging
                                                        ? 'border-zinc-300 bg-zinc-800/70'
                                                        : 'border-zinc-700 bg-zinc-900/50 hover:border-zinc-500 hover:bg-zinc-900'
                                                }`}
                                        >
                                            <PaperClipIcon
                                                className={
                                                    isLight ? 'size-5 text-zinc-500 mb-2' : 'size-5 text-zinc-400 mb-2'
                                                }
                                            />
                                            <p
                                                className={
                                                    isLight
                                                        ? 'text-xs font-medium text-zinc-900'
                                                        : 'text-xs font-medium text-zinc-200'
                                                }
                                            >
                                                Haga clic para adjuntar o arrastre el archivo aquí
                                            </p>
                                            <p
                                                className={
                                                    isLight ? 'text-xs text-zinc-600 mt-0.5' : 'text-xs text-zinc-400 mt-0.5'
                                                }
                                            >
                                                Copia del documento de identidad o pasaporte
                                            </p>
                                        </div>
                                    ) : (
                                        <div
                                            className={
                                                isLight
                                                    ? 'rounded-lg border border-zinc-200 bg-zinc-50 p-3 flex items-center justify-between gap-3'
                                                    : 'rounded-lg border border-zinc-800 bg-zinc-900 p-3 flex items-center justify-between gap-3'
                                            }
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                {fileInfo.type === 'image' ? (
                                                    <div
                                                        className={
                                                            isLight
                                                                ? 'relative size-11 rounded-md overflow-hidden border border-zinc-200 shrink-0 bg-white flex items-center justify-center'
                                                                : 'relative size-11 rounded-md overflow-hidden border border-zinc-700 shrink-0 bg-zinc-950 flex items-center justify-center'
                                                        }
                                                    >
                                                        {fileInfo.previewUrl ? (
                                                            <img
                                                                src={fileInfo.previewUrl}
                                                                alt="Documento adjunto"
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <PhotoIcon className="size-5 text-zinc-400" />
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div
                                                        className={
                                                            isLight
                                                                ? 'size-11 rounded-md border border-zinc-200 bg-white text-zinc-600 shrink-0 flex items-center justify-center'
                                                                : 'size-11 rounded-md border border-zinc-700 bg-zinc-950 text-zinc-300 shrink-0 flex items-center justify-center'
                                                        }
                                                    >
                                                        <DocumentTextIcon
                                                            className={
                                                                isLight ? 'size-5 text-zinc-600' : 'size-5 text-zinc-300'
                                                            }
                                                        />
                                                    </div>
                                                )}

                                                <div className="flex flex-col min-w-0">
                                                    <span
                                                        className={
                                                            isLight
                                                                ? 'text-xs font-medium text-zinc-950 truncate'
                                                                : 'text-xs font-medium text-zinc-100 truncate'
                                                        }
                                                    >
                                                        {fileInfo.name}
                                                    </span>
                                                    <span
                                                        className={
                                                            isLight
                                                                ? 'text-xs text-zinc-600 tabular-nums mt-0.5'
                                                                : 'text-xs text-zinc-400 tabular-nums mt-0.5'
                                                        }
                                                    >
                                                        {fileInfo.type.toUpperCase()} · {fileInfo.size}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1.5 shrink-0">
                                                {fileInfo.type === 'image' && fileInfo.previewUrl && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        onPress={() => setShowFullImageModal(true)}
                                                        className={
                                                            isLight
                                                                ? 'h-8 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100'
                                                                : 'h-8 rounded-md border border-zinc-700 bg-zinc-800 px-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700'
                                                        }
                                                    >
                                                        <EyeIcon className="size-3.5" />
                                                        <span>Ver</span>
                                                    </Button>
                                                )}
                                                {fileInfo.type === 'pdf' && fileInfo.previewUrl && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        onPress={() => window.open(fileInfo.previewUrl!, '_blank')}
                                                        className={
                                                            isLight
                                                                ? 'h-8 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100'
                                                                : 'h-8 rounded-md border border-zinc-700 bg-zinc-800 px-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700'
                                                        }
                                                    >
                                                        <EyeIcon className="size-3.5" />
                                                        <span>Abrir</span>
                                                    </Button>
                                                )}
                                                <Button
                                                    type="button"
                                                    isIconOnly
                                                    size="sm"
                                                    aria-label="Eliminar archivo adjunto"
                                                    onPress={removeAttachedFile}
                                                    className={
                                                        isLight
                                                            ? 'h-8 w-8 rounded-md border border-zinc-300 bg-white text-zinc-600 hover:bg-rose-50 hover:text-rose-700'
                                                            : 'h-8 w-8 rounded-md border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-rose-400'
                                                    }
                                                >
                                                    <XMarkIcon className="size-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </section>
                            </form>
                        </ModalBody>

                        <ModalFooter className="flex items-center justify-end gap-2.5">
                            <Button
                                type="button"
                                onPress={handleResetAndClose}
                                className={
                                    isLight
                                        ? 'h-9 rounded-md border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400'
                                        : 'h-9 rounded-lg border border-zinc-700 bg-zinc-900 px-4 text-sm font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white'
                                }
                            >
                                Cancelar
                            </Button>
                            <Button
                                form="newHuespedForm"
                                type="button"
                                onPress={() => {
                                    handleSubmit(onSubmit)();
                                }}
                                className={
                                    isLight
                                        ? 'h-9 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800'
                                        : 'h-9 rounded-lg bg-zinc-100 px-4 text-sm font-semibold text-zinc-900 hover:bg-white'
                                }
                            >
                                Guardar huésped
                            </Button>
                        </ModalFooter>

                        {showFullImageModal && fileInfo?.previewUrl && (
                            <div
                                className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4"
                                onClick={() => setShowFullImageModal(false)}
                            >
                                <div
                                    className={
                                        isLight
                                            ? 'relative max-w-2xl max-h-[85vh] bg-white p-2 rounded-lg border border-zinc-200'
                                            : 'relative max-w-2xl max-h-[85vh] bg-zinc-950 p-2 rounded-xl border border-zinc-800'
                                    }
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <button
                                        type="button"
                                        aria-label="Cerrar vista previa"
                                        onClick={() => setShowFullImageModal(false)}
                                        className={
                                            isLight
                                                ? 'absolute -top-3 -right-3 size-8 rounded-full bg-white border border-zinc-300 text-zinc-800 flex items-center justify-center hover:bg-zinc-100 cursor-pointer'
                                                : 'absolute -top-3 -right-3 size-8 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-100 flex items-center justify-center hover:bg-zinc-800 cursor-pointer'
                                        }
                                    >
                                        <XMarkIcon className="size-4" />
                                    </button>
                                    <img
                                        src={fileInfo.previewUrl}
                                        alt="Documento ampliado"
                                        className="max-h-[80vh] w-auto object-contain rounded-md"
                                    />
                                </div>
                            </div>
                        )}
                    </>
                )}
            </ModalContent>
        </Modal>
    );
}

