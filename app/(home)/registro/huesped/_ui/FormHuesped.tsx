'use client';

import React, { useRef, useState, useEffect } from 'react';
// import dynamic from 'next/dynamic';
import {
    addToast,
    Autocomplete,
    AutocompleteItem,
    Avatar,
    Button,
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
    XMarkIcon,
    CheckCircleIcon,
    BuildingOffice2Icon,
    MapPinIcon,
    FlagIcon,
    TruckIcon,
    BriefcaseIcon,
    PencilSquareIcon,
    ArrowPathIcon,
    ShieldCheckIcon,
    CheckBadgeIcon,
    SparklesIcon as SparklesSolid,
    ArrowsPointingOutIcon,
    LockClosedIcon,
    CheckIcon,
} from '@heroicons/react/24/outline';
import { Controller, useForm } from 'react-hook-form';
import { getInfoDocumento } from '@/server/actions/get-info-reservante';
import { registrarHuespedTemporalAction } from '@/server/actions/hospedaje/registrar-temporal-huesped-action';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import SignatureCanvas from 'react-signature-canvas';
import { Language, translations } from './translations';

export interface FormHuespedProps {
    token: string;
    person: number;
    tiposDocumento: TipoDocumento[];
    paises: Pais[];
    roomNumber?: string | number;
    roomType?: string;
    maxPersonas?: number;
}

interface AttachedFileInfo {
    name: string;
    size: string;
    type: 'image' | 'pdf';
    previewUrl: string | null;
}

interface HuespedFormValues {
    tipoHuesped: 'natural' | 'empresa';
    tipoDocumentoId: string;
    numeroDocumento: string;
    nombreCompleto: string;
    edad?: number;
    genero: 'M' | 'F' | 'O';
    pais: string;
    telefono: string;
    email: string;
    direccion: string;
    ciudad: string;
    procedencia: string;
    destino: string;
    motivoViaje: 'turismo' | 'negocios' | 'otro';
    medioTransporte: string;
    documentoAdjunto?: string;
    firma: string;
}

const FormHuesped: React.FC<FormHuespedProps> = ({
    token,
    person,
    tiposDocumento = [],
    paises = [],
    roomNumber,
    roomType,
    maxPersonas = 1,
}) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const sigCanvasRef = useRef<SignatureCanvas | null>(null);
    const modalSigCanvasRef = useRef<SignatureCanvas | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const [isMounted, setIsMounted] = useState(false);
    const [lang, setLang] = useState<Language>('es');
    const [isSearchingDoc, setIsSearchingDoc] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [hasSignature, setHasSignature] = useState(false);
    const [isPadActive, setIsPadActive] = useState(false);
    const [showSignatureModal, setShowSignatureModal] = useState(false);
    const [savedFirma, setSavedFirma] = useState<string>('');
    const [fileInfo, setFileInfo] = useState<AttachedFileInfo | null>(null);
    const [showFullImageModal, setShowFullImageModal] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        try {
            const saved = localStorage.getItem('huesped_preferred_lang') as Language;
            if (saved && (saved === 'es' || saved === 'en' || saved === 'pt')) {
                setLang(saved);
            } else if (typeof navigator !== 'undefined') {
                const navLang = navigator.language?.toLowerCase() || '';
                if (navLang.startsWith('pt')) setLang('pt');
                else if (navLang.startsWith('en')) setLang('en');
            }
        } catch (_) { }
    }, []);

    const handleSetLang = (newLang: Language) => {
        setLang(newLang);
        try {
            localStorage.setItem('huesped_preferred_lang', newLang);
        } catch (_) { }
    };

    const t = translations[lang];

    const {
        control,
        setValue,
        getValues,
        watch,
        handleSubmit,
        formState: { errors },
    } = useForm<HuespedFormValues>({
        mode: 'onChange',
        defaultValues: {
            tipoHuesped: 'natural',
            tipoDocumentoId: '',
            numeroDocumento: '',
            nombreCompleto: '',
            edad: undefined,
            genero: 'M',
            pais: '',
            telefono: '',
            email: '',
            direccion: '',
            ciudad: '',
            procedencia: '',
            destino: '',
            motivoViaje: 'turismo',
            medioTransporte: '',
            documentoAdjunto: undefined,
            firma: '',
        },
    });

    // Auto-select DNI or first document type
    useEffect(() => {
        if (tiposDocumento.length > 0) {
            const dni = tiposDocumento.find((t) => t.nombre.toUpperCase() === 'DNI');
            if (dni) {
                setValue('tipoDocumentoId', dni.id);
            } else {
                setValue('tipoDocumentoId', tiposDocumento[0].id);
            }
        }
        if (paises.length > 0) {
            const peru = paises.find((p) => p.nombre.toLowerCase().includes('perú') || p.nombre.toLowerCase().includes('peru'));
            if (peru) {
                setValue('pais', peru.id);
            }
        }
    }, [tiposDocumento, paises, setValue]);

    // Advanced GSAP Entrance Timeline
    useGSAP(
        () => {
            if (!containerRef.current) return;
            const elements = containerRef.current.querySelectorAll('.gsap-bento-card');
            gsap.fromTo(
                elements,
                {
                    opacity: 0,
                    y: 35,
                    scale: 0.97,
                },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.65,
                    stagger: 0.09,
                    ease: 'power3.out',
                }
            );
        },
        { scope: containerRef, dependencies: [isSubmitted] }
    );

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
                title: t.toastUnsupportedFormatTitle,
                description: t.toastUnsupportedFormatDesc,
                color: 'warning',
            });
            return;
        }

        const MAX_BYTES = 10 * 1024 * 1024; // 10MB
        if (file.size > MAX_BYTES) {
            addToast({
                title: t.toastFileTooLargeTitle,
                description: t.toastFileTooLargeDesc,
                color: 'danger',
            });
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const dataUrl = e.target?.result as string;
            setFileInfo({
                name: file.name,
                size: formatFileSize(file.size),
                type: isImage ? 'image' : 'pdf',
                previewUrl: dataUrl,
            });
            setValue('documentoAdjunto', dataUrl);
            addToast({
                title: t.toastFileLoadedTitle,
                description: t.toastFileLoadedDesc(file.name),
                color: 'success',
            });
        };
        reader.readAsDataURL(file);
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
        setFileInfo(null);
        setValue('documentoAdjunto', undefined);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const searchDocument = async (tipo: string, numero: string) => {
        if (!tipo || !numero) {
            addToast({
                title: t.toastIncompleteSearchTitle,
                description: t.toastIncompleteSearchDesc,
                color: 'warning',
            });
            return;
        }

        setIsSearchingDoc(true);
        try {
            const response = await getInfoDocumento(tipo, numero);
            if (response && response.ok) {
                if (response.isDNI) {
                    const full = `${response.data.nombres || ''} ${response.data.apellidos || ''}`.trim();
                    setValue('nombreCompleto', full);
                } else if (response.isRuc) {
                    setValue('nombreCompleto', response.data.name || '');
                    setValue('direccion', response.data.address || '');
                } else if (response.isCurrent) {
                    const rawFull = (response.data.nombreCompleto || '').trim();
                    setValue('nombreCompleto', rawFull);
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
                    title: t.toastSearchSuccessTitle,
                    description: t.toastSearchSuccessDesc,
                    color: 'success',
                });
            } else {
                addToast({
                    title: t.toastNoResultsTitle,
                    description: t.toastNoResultsDesc,
                    color: 'warning',
                });
            }
        } catch (err) {
            console.error('Error al consultar documento:', err);
            addToast({
                title: t.toastConnectionErrorTitle,
                description: t.toastConnectionErrorDesc,
                color: 'danger',
            });
        } finally {
            setIsSearchingDoc(false);
        }
    };

    // Signature Canvas Handlers
    const handleClearSignature = () => {
        if (sigCanvasRef.current) {
            sigCanvasRef.current.clear();
        }
        setValue('firma', '', { shouldValidate: true });
        setSavedFirma('');
        setHasSignature(false);
        setIsPadActive(false);
    };

    const handleCaptureSignature = () => {
        if (!sigCanvasRef.current || sigCanvasRef.current.isEmpty()) {
            return;
        }
        try {
            const dataUrl = sigCanvasRef.current.getTrimmedCanvas().toDataURL('image/png');
            setValue('firma', dataUrl, { shouldValidate: true });
            setSavedFirma(dataUrl);
            setHasSignature(true);
        } catch (error) {
            const fallbackDataUrl = sigCanvasRef.current.toDataURL('image/png');
            setValue('firma', fallbackDataUrl, { shouldValidate: true });
            setSavedFirma(fallbackDataUrl);
            setHasSignature(true);
        }
    };

    const handleEditSignature = () => {
        setIsPadActive(true);
        setTimeout(() => {
            if (savedFirma && sigCanvasRef.current) {
                try {
                    sigCanvasRef.current.fromDataURL(savedFirma);
                } catch (_) { }
            }
        }, 60);
    };

    const handleOpenSignatureModal = () => {
        setShowSignatureModal(true);
        setTimeout(() => {
            const currentFirma = savedFirma || getValues('firma');
            if (currentFirma && modalSigCanvasRef.current) {
                try {
                    modalSigCanvasRef.current.fromDataURL(currentFirma);
                } catch (_) { }
            }
        }, 120);
    };

    const handleClearModalSignature = () => {
        if (modalSigCanvasRef.current) {
            modalSigCanvasRef.current.clear();
        }
    };

    const handleSaveModalSignature = () => {
        if (!modalSigCanvasRef.current || modalSigCanvasRef.current.isEmpty()) {
            addToast({
                title: t.toastSignatureRequiredTitle,
                description: t.toastSignatureRequiredDesc,
                color: 'warning',
            });
            return;
        }
        try {
            const dataUrl = modalSigCanvasRef.current.getTrimmedCanvas().toDataURL('image/png');
            setValue('firma', dataUrl, { shouldValidate: true });
            setSavedFirma(dataUrl);
            setHasSignature(true);
            setIsPadActive(false);
            if (sigCanvasRef.current) {
                try {
                    sigCanvasRef.current.clear();
                    sigCanvasRef.current.fromDataURL(dataUrl);
                } catch (_) { }
            }
            setShowSignatureModal(false);
        } catch (_) {
            const fallbackDataUrl = modalSigCanvasRef.current.toDataURL('image/png');
            setValue('firma', fallbackDataUrl, { shouldValidate: true });
            setSavedFirma(fallbackDataUrl);
            setHasSignature(true);
            setIsPadActive(false);
            setShowSignatureModal(false);
        }
    };

    // Form Submission
    const onSubmit = async (values: HuespedFormValues) => {
        if (!hasSignature || !values.firma) {
            addToast({
                title: t.toastSignatureRequiredTitle,
                description: t.toastSignatureRequiredDesc,
                color: 'warning',
            });
            return;
        }

        if (!values.numeroDocumento || !values.nombreCompleto || !values.telefono) {
            addToast({
                title: t.toastFieldsRequiredTitle,
                description: t.toastFieldsRequiredDesc,
                color: 'warning',
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const cleanName = (values.nombreCompleto || '').trim();
            const parts = cleanName.split(/\s+/);
            const mid = Math.ceil(parts.length / 2);
            const nombreFinal = parts.length > 1 ? parts.slice(0, mid).join(' ') : cleanName;
            const apellidosFinal = parts.length > 1 ? parts.slice(mid).join(' ') : cleanName;

            const res = await registrarHuespedTemporalAction({
                token,
                person,
                tipoHuesped: values.tipoHuesped,
                tipoDocumentoId: values.tipoDocumentoId,
                numeroDocumento: values.numeroDocumento,
                nombre: nombreFinal,
                apellidos: apellidosFinal,
                nombreCompleto: cleanName,
                edad: values.edad ? Number(values.edad) : undefined,
                genero: values.genero,
                pais: values.pais,
                telefono: values.telefono,
                email: values.email,
                direccion: values.direccion,
                ciudad: values.ciudad,
                procedencia: values.procedencia,
                destino: values.destino,
                motivoViaje: values.motivoViaje,
                medioTransporte: values.medioTransporte,
                documentoAdjunto: values.documentoAdjunto,
                firma: values.firma,
            });

            if (res.ok) {
                setIsSubmitted(true);
                addToast({
                    title: t.toastSuccessTitle,
                    description:
                        lang === 'es'
                            ? res.msg
                            : lang === 'en'
                                ? 'Registration completed successfully. Your data and signature have been saved.'
                                : 'Registro concluído com sucesso. Seus dados e assinatura foram salvos.',
                    color: 'success',
                });
            } else {
                addToast({
                    title: t.toastFailedTitle,
                    description: lang === 'es' ? (res.msg || t.toastFailedDesc) : t.toastFailedDesc,
                    color: 'danger',
                });
            }
        } catch (error) {
            // console.error('Error al enviar formulario de huésped:', error);
            addToast({
                title: t.toastServerErrorTitle,
                description: t.toastServerErrorDesc,
                color: 'danger',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Success State View
    if (isSubmitted) {
        return (
            <div className="w-full max-w-3xl mx-auto py-12 px-4 sm:px-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="relative rounded-3xl border border-lime-500/30 bg-slate-900/90 p-8 sm:p-12 shadow-2xl backdrop-blur-2xl text-center overflow-hidden"
                >
                    <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 bg-lime-500/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="w-20 h-20 rounded-3xl bg-linear-to-tr from-lime-500 to-emerald-400 text-slate-950 flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(132,204,22,0.4)] mb-6">
                        <CheckBadgeIcon className="w-11 h-11" />
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-lime-500/10 text-lime-400 border border-lime-500/30 mb-3">
                        <ShieldCheckIcon className="w-4 h-4" />
                        {t.checkInVerified}
                    </span>

                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                        {t.successTitle(person)}
                    </h2>

                    <p className="text-slate-300 text-sm sm:text-base max-w-lg mx-auto mt-3 leading-relaxed">
                        {t.successDesc}{' '}
                        <strong className="text-lime-400 font-bold">
                            {t.successRoom} {roomNumber || 'Asignada'}
                        </strong>.
                    </p>

                    <div className="mt-8 p-4 sm:p-6 rounded-2xl bg-slate-950/80 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center shrink-0">
                                <SparklesIcon className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-slate-400">{t.titularLabel}</p>
                                <p className="text-sm font-bold text-white truncate max-w-[220px]">
                                    {watch('nombreCompleto')?.trim() || t.guestFallback}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 font-medium">
                                {t.documentLabel}: {watch('numeroDocumento')}
                            </span>
                        </div>
                    </div>

                    <p className="text-xs text-slate-500 mt-6">
                        {t.successFootnote}
                    </p>
                </motion.div>
            </div>
        );
    }

    return (
        <div ref={containerRef} className="w-full max-w-5xl mx-auto space-y-6 sm:space-y-8 pb-16">
            {/* 1. FLOATING MINIMAL SPLIT NAVIGATION */}
            <header className="sticky top-4 z-40 w-full">
                <div className="rounded-2xl border border-slate-800/90 bg-slate-950/80 p-3 sm:px-6 sm:py-3.5 backdrop-blur-xl shadow-2xl flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 sm:gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-linear-to-br from-lime-400 to-emerald-500 text-slate-950 flex items-center justify-center font-extrabold text-sm shrink-0 shadow-md shadow-lime-500/20">
                            H
                        </div>
                        <div className="flex flex-col min-w-0 text-left">
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-extrabold text-white tracking-tight truncate">
                                    {t.hotelName}
                                </span>
                                <span className="hidden sm:inline-flex rounded-full bg-lime-500/15 text-lime-400 border border-lime-500/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                                    {t.onlineCheckIn}
                                </span>
                            </div>
                            <span className="text-[11px] text-slate-400 truncate">
                                {t.room} {roomNumber || '—'} {roomType ? `• ${roomType}` : ''}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto">
                        {/* Selector de idioma / Language Switcher */}
                        <div className="flex items-center p-1 rounded-xl bg-slate-900/90 border border-slate-800 shadow-inner">
                            {(
                                [
                                    { code: 'es' as const, label: 'ES', flag: '🇪🇸' },
                                    { code: 'en' as const, label: 'EN', flag: '🇺🇸' },
                                    { code: 'pt' as const, label: 'PT', flag: '🇧🇷' },
                                ] as const
                            ).map((item) => {
                                const isActive = lang === item.code;
                                return (
                                    <button
                                        key={item.code}
                                        type="button"
                                        onClick={() => handleSetLang(item.code)}
                                        className={`relative px-2 sm:px-2.5 py-1 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer select-none ${isActive
                                            ? 'text-slate-950 font-black'
                                            : 'text-slate-400 hover:text-slate-200'
                                            }`}
                                        title={item.code === 'es' ? 'Español' : item.code === 'en' ? 'English' : 'Português'}
                                    >
                                        {isActive && (
                                            <motion.div
                                                layoutId="activeLangIndicator"
                                                className="absolute inset-0 rounded-lg bg-linear-to-r from-lime-400 to-emerald-400 shadow-sm"
                                                transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                                            />
                                        )}
                                        <span className="relative z-10 text-xs">{item.flag}</span>
                                        <span className="relative z-10 text-[11px] uppercase tracking-wider">{item.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Indicador de pasajero */}
                        <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
                            <span>{t.passenger} #{person}</span>
                            <span className="text-slate-500 font-normal hidden sm:inline">
                                {person === 1 ? t.holder : t.companion}
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            {/* 2. ATTENTION (HERO SECTION - 2 LINES MAX RULE) */}
            <section className="text-center space-y-3 pt-2 sm:pt-4 px-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-lime-500/30 bg-lime-500/10 px-3.5 py-1 text-xs font-bold text-lime-400">
                    <SparklesSolid className="w-3.5 h-3.5" />
                    <span>{t.badge}</span>
                </div>

                <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight bg-linear-to-r from-lime-100 via-emerald-100 to-teal-100 bg-clip-text text-transparent max-w-4xl mx-auto leading-tight">
                    {t.heroTitle}
                </h1>

                <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
                    {t.heroSubtitle}
                </p>
            </section>

            {/* 3. INTEREST (GAPLESS DENSE BENTO GRID WITH 100% INTERLOCKING SPANS) */}
            <form id="formHuespedClient" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 grid-flow-dense text-left">
                    {/* BENTO CARD 1: DATOS PERSONALES & IDENTIFICACIÓN (7 COLS) */}
                    <div className="gsap-bento-card col-span-12 lg:col-span-7 rounded-3xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 shadow-xl backdrop-blur-xl space-y-4 hover:border-slate-700/80 transition-colors">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center">
                                    <UserIcon className="w-4 h-4" />
                                </div>
                                <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                                    {t.personalInfoTitle}
                                </h2>
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                                {t.requiredBadge}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                            {/* Tipo de Documento */}
                            <div className="sm:col-span-6 flex flex-col gap-1">
                                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                    <IdentificationIcon className="w-3.5 h-3.5 text-indigo-400" />
                                    {t.docType} <span className="text-rose-400">*</span>
                                </label>
                                <Controller
                                    control={control}
                                    name="tipoDocumentoId"
                                    rules={{ required: t.valDocType }}
                                    render={({ field: { value, onChange } }) => (
                                        <div className="relative grid grid-cols-1">
                                            <select
                                                id="tipoDocumentoId"
                                                className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3 text-xs sm:text-sm text-slate-100 bg-slate-950 border border-slate-700/80 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                value={value}
                                                onChange={onChange}
                                            >
                                                <option value="" disabled className="bg-slate-900 text-slate-400">
                                                    {t.docTypeSelect}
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

                            {/* Número de Documento con botón de Búsqueda */}
                            <div className="sm:col-span-6 flex flex-col gap-1">
                                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                    <IdentificationIcon className="w-3.5 h-3.5 text-purple-400" />
                                    {t.docNumber} <span className="text-rose-400">*</span>
                                </label>
                                <div className="flex items-center">
                                    <Controller
                                        control={control}
                                        name="numeroDocumento"
                                        rules={{ required: t.valDocNumber }}
                                        render={({ field: { value, onChange } }) => (
                                            <input
                                                type="text"
                                                placeholder={t.docNumberPlaceholder}
                                                className="w-full rounded-l-xl bg-slate-950 border border-slate-700/80 py-2.5 px-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                value={value}
                                                onChange={onChange}
                                            />
                                        )}
                                    />
                                    {/* <button
                                        type="button"
                                        disabled={isSearchingDoc}
                                        onClick={() => {
                                            const tipo = watch('tipoDocumentoId');
                                            const num = watch('numeroDocumento');
                                            searchDocument(tipo, num);
                                        }}
                                        className="flex items-center justify-center gap-1 rounded-r-xl bg-lime-600 hover:bg-lime-500 text-slate-950 font-bold px-3 py-2.5 text-xs transition-all active:scale-95 cursor-pointer shrink-0 disabled:opacity-50"
                                        title={t.searchTitle}
                                    >
                                        {isSearchingDoc ? (
                                            <Spinner size="sm" color="default" />
                                        ) : (
                                            <>
                                                <MagnifyingGlassIcon className="w-3.5 h-3.5" />
                                                <span className="hidden sm:inline">{t.searchBtn}</span>
                                            </>
                                        )}
                                    </button> */}
                                </div>
                            </div>

                            {/* Nombre Completo */}
                            <div className="sm:col-span-12 flex flex-col gap-1">
                                <label htmlFor="nombreCompleto" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                    <UserIcon className="w-3.5 h-3.5 text-emerald-400" />
                                    {t.fullName} <span className="text-rose-400">*</span>
                                </label>
                                <Controller
                                    control={control}
                                    name="nombreCompleto"
                                    rules={{ required: t.valFullName }}
                                    render={({ field: { value, onChange } }) => (
                                        <input
                                            id="nombreCompleto"
                                            type="text"
                                            placeholder={t.fullNamePlaceholder}
                                            className="w-full rounded-xl bg-slate-950 border border-slate-700/80 py-2.5 px-3.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                            value={value}
                                            onChange={onChange}
                                        />
                                    )}
                                />
                                {errors.nombreCompleto && (
                                    <span className="text-[11px] text-rose-400">{errors.nombreCompleto.message}</span>
                                )}
                            </div>

                            {/* Edad */}
                            <div className="sm:col-span-6 flex flex-col gap-1">
                                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                    <CalendarIcon className="w-3.5 h-3.5 text-amber-400" />
                                    {t.age} <span className="text-rose-400">*</span>
                                </label>
                                <Controller
                                    control={control}
                                    name="edad"
                                    rules={{ required: t.valAge }}
                                    render={({ field: { value, onChange } }) => (
                                        <input
                                            type="number"
                                            min={0}
                                            max={120}
                                            placeholder={t.agePlaceholder}
                                            className="w-full rounded-xl bg-slate-950 border border-slate-700/80 py-2.5 px-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                            value={value ?? ''}
                                            onChange={(e) => {
                                                const v = e.target.value;
                                                onChange(v === '' ? undefined : Number(v));
                                            }}
                                        />
                                    )}
                                />
                            </div>

                            {/* Género */}
                            <div className="sm:col-span-6 flex flex-col gap-1">
                                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                    <SparklesIcon className="w-3.5 h-3.5 text-teal-400" />
                                    {t.gender} <span className="text-rose-400">*</span>
                                </label>
                                <Controller
                                    control={control}
                                    name="genero"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="relative grid grid-cols-1">
                                            <select
                                                id="genero"
                                                className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3 text-xs sm:text-sm text-slate-100 bg-slate-950 border border-slate-700/80 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                value={value || 'M'}
                                                onChange={onChange}
                                            >
                                                <option value="M" className="bg-slate-900 text-slate-100">{t.genderMale}</option>
                                                <option value="F" className="bg-slate-900 text-slate-100">{t.genderFemale}</option>
                                                <option value="O" className="bg-slate-900 text-slate-100">{t.genderOther}</option>
                                            </select>
                                            <ChevronDownIcon
                                                aria-hidden="true"
                                                className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-slate-400"
                                            />
                                        </div>
                                    )}
                                />
                            </div>

                            {/* País */}
                            <div className="sm:col-span-6 flex flex-col gap-1">
                                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                    <GlobeAmericasIcon className="w-3.5 h-3.5 text-cyan-400" />
                                    {t.country} <span className="text-rose-400">*</span>
                                </label>
                                <Controller
                                    control={control}
                                    name="pais"
                                    rules={{ required: t.valCountry }}
                                    render={({ field: { value, onChange } }) => (
                                        <Autocomplete
                                            size="md"
                                            placeholder={t.countryPlaceholder}
                                            onSelectionChange={(val) => onChange(val ? String(val) : '')}
                                            defaultItems={paises}
                                            selectedKey={value || undefined}
                                            classNames={{
                                                base: 'bg-slate-950 text-slate-100 rounded-xl',
                                            }}
                                        >
                                            {(item) => (
                                                <AutocompleteItem
                                                    key={item.id}
                                                    startContent={
                                                        <Avatar
                                                            alt={item.nombre}
                                                            className="w-4 h-4 shrink-0"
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

                            {/* Ciudad */}
                            <div className="sm:col-span-6 flex flex-col gap-1">
                                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                    <BuildingOffice2Icon className="w-3.5 h-3.5 text-amber-400" />
                                    {t.city}
                                </label>
                                <Controller
                                    control={control}
                                    name="ciudad"
                                    render={({ field: { value, onChange } }) => (
                                        <input
                                            type="text"
                                            placeholder={t.cityPlaceholder}
                                            className="w-full rounded-xl bg-slate-950 border border-slate-700/80 py-2.5 px-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                            value={value}
                                            onChange={onChange}
                                        />
                                    )}
                                />
                            </div>

                            {/* Teléfono */}
                            <div className="sm:col-span-6 flex flex-col gap-1">
                                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                    <PhoneIcon className="w-3.5 h-3.5 text-sky-400" />
                                    {t.phone} <span className="text-rose-400">*</span>
                                </label>
                                <Controller
                                    control={control}
                                    name="telefono"
                                    rules={{ required: t.valPhone }}
                                    render={({ field: { value, onChange } }) => (
                                        <input
                                            type="tel"
                                            placeholder={t.phonePlaceholder}
                                            className="w-full rounded-xl bg-slate-950 border border-slate-700/80 py-2.5 px-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                            value={value}
                                            onChange={onChange}
                                        />
                                    )}
                                />
                            </div>

                            {/* Correo Electrónico */}
                            <div className="sm:col-span-6 flex flex-col gap-1">
                                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                    <EnvelopeIcon className="w-3.5 h-3.5 text-teal-400" />
                                    {t.email}
                                </label>
                                <Controller
                                    control={control}
                                    name="email"
                                    render={({ field: { value, onChange } }) => (
                                        <input
                                            type="email"
                                            placeholder={t.emailPlaceholder}
                                            className="w-full rounded-xl bg-slate-950 border border-slate-700/80 py-2.5 px-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                            value={value}
                                            onChange={onChange}
                                        />
                                    )}
                                />
                            </div>
                        </div>
                    </div>

                    {/* BENTO CARD 2: ITINERARIO & PROCEDENCIA (5 COLS) */}
                    <div className="gsap-bento-card col-span-12 lg:col-span-5 rounded-3xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 shadow-xl backdrop-blur-xl space-y-4 hover:border-slate-700/80 transition-colors flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center">
                                        <MapPinIcon className="w-4 h-4" />
                                    </div>
                                    <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                                        {t.itineraryTitle}
                                    </h2>
                                </div>
                                <span className="text-[10px] font-medium text-slate-400">{t.stayBadge}</span>
                            </div>

                            <div className="space-y-3.5">
                                {/* Dirección de Residencia */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                        <HomeIcon className="w-3.5 h-3.5 text-lime-400" />
                                        {t.address}
                                    </label>
                                    <Controller
                                        control={control}
                                        name="direccion"
                                        render={({ field: { value, onChange } }) => (
                                            <input
                                                type="text"
                                                placeholder={t.addressPlaceholder}
                                                className="w-full rounded-xl bg-slate-950 border border-slate-700/80 py-2.5 px-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                value={value}
                                                onChange={onChange}
                                            />
                                        )}
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {/* Motivo de Viaje */}
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <BriefcaseIcon className="w-3.5 h-3.5 text-teal-400" />
                                            {t.motive}
                                        </label>
                                        <Controller
                                            control={control}
                                            name="motivoViaje"
                                            render={({ field: { value, onChange } }) => (
                                                <div className="relative grid grid-cols-1">
                                                    <select
                                                        id="motivoViaje"
                                                        className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3 text-xs sm:text-sm text-slate-100 bg-slate-950 border border-slate-700/80 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                        value={value || 'turismo'}
                                                        onChange={onChange}
                                                    >
                                                        <option value="turismo" className="bg-slate-900 text-slate-100">{t.motiveTourism}</option>
                                                        <option value="negocios" className="bg-slate-900 text-slate-100">{t.motiveBusiness}</option>
                                                        <option value="otro" className="bg-slate-900 text-slate-100">{t.motiveOther}</option>
                                                    </select>
                                                    <ChevronDownIcon
                                                        aria-hidden="true"
                                                        className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-slate-400"
                                                    />
                                                </div>
                                            )}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {/* Procedencia */}
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <MapPinIcon className="w-3.5 h-3.5 text-rose-400" />
                                            {t.origin}
                                        </label>
                                        <Controller
                                            control={control}
                                            name="procedencia"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="text"
                                                    placeholder={t.originPlaceholder}
                                                    className="w-full rounded-xl bg-slate-950 border border-slate-700/80 py-2.5 px-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                    </div>

                                    {/* Destino */}
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <FlagIcon className="w-3.5 h-3.5 text-emerald-400" />
                                            {t.destination}
                                        </label>
                                        <Controller
                                            control={control}
                                            name="destino"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="text"
                                                    placeholder={t.destinationPlaceholder}
                                                    className="w-full rounded-xl bg-slate-950 border border-slate-700/80 py-2.5 px-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                    </div>
                                </div>

                                {/* Medio de Transporte */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                        <TruckIcon className="w-3.5 h-3.5 text-cyan-400" />
                                        {t.transport}
                                    </label>
                                    <Controller
                                        control={control}
                                        name="medioTransporte"
                                        render={({ field: { value, onChange } }) => (
                                            <input
                                                type="text"
                                                placeholder={t.transportPlaceholder}
                                                className="w-full rounded-xl bg-slate-950 border border-slate-700/80 py-2.5 px-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                value={value}
                                                onChange={onChange}
                                            />
                                        )}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* BENTO CARD 3: DOCUMENTO ADJUNTO / FOTO DEL DNI (5 COLS)
                    <div className="gsap-bento-card col-span-12 lg:col-span-5 rounded-3xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 shadow-xl backdrop-blur-xl space-y-3.5 hover:border-slate-700/80 transition-colors flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
                                        <PaperClipIcon className="w-4 h-4" />
                                    </div>
                                    <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                                        {t.attachmentTitle}
                                    </h2>
                                </div>
                                <span className="text-[10px] font-medium text-slate-400">{t.optionalBadge}</span>
                            </div>

                            <p className="text-xs text-slate-400 mb-2">
                                {t.attachmentDesc}
                            </p>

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
                                        initial={{ opacity: 0, y: 4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -4 }}
                                        onClick={() => fileInputRef.current?.click()}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                        className={`relative flex flex-col items-center justify-center w-full min-h-[140px] rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer p-4 text-center select-none ${isDragging
                                            ? 'border-lime-500 bg-lime-500/15 scale-[1.01]'
                                            : 'border-slate-700/80 bg-slate-950/60 hover:border-lime-500/60 hover:bg-slate-950/90'
                                            }`}
                                    >
                                        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 mb-2">
                                            <PaperClipIcon className="w-5 h-5 text-lime-400" />
                                        </div>
                                        <p className="text-xs font-semibold text-slate-200">
                                            {t.dropzoneTitle}
                                        </p>
                                        <p className="text-[11px] text-slate-400 mt-0.5">
                                            {t.dropzoneSubtitle}
                                        </p>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="preview"
                                        initial={{ opacity: 0, scale: 0.97 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.97 }}
                                        className="rounded-2xl border border-slate-700/80 bg-slate-950/80 p-3.5 flex items-center justify-between gap-3"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            {fileInfo.type === 'image' ? (
                                                <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-700 shrink-0 bg-slate-950 flex items-center justify-center">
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
                                                <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 shrink-0 flex flex-col items-center justify-center">
                                                    <DocumentTextIcon className="w-5 h-5 text-rose-400" />
                                                    <span className="text-[9px] font-bold tracking-wider uppercase mt-0.5">
                                                        PDF
                                                    </span>
                                                </div>
                                            )}

                                            <div className="flex flex-col min-w-0 text-left">
                                                <span className="text-xs font-semibold text-slate-100 truncate">
                                                    {fileInfo.name}
                                                </span>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className="text-[10px] font-medium text-slate-400 bg-slate-900 px-2 py-0.5 rounded-md border border-slate-800">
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
                                                    className="rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                                                    onPress={() => setShowFullImageModal(true)}
                                                    title={t.viewFullImage}
                                                >
                                                    <EyeIcon className="w-4 h-4" />
                                                </Button>
                                            )}
                                            <Button
                                                isIconOnly
                                                size="sm"
                                                variant="flat"
                                                color="danger"
                                                className="rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20"
                                                onPress={removeAttachedFile}
                                                title={t.deleteFile}
                                            >
                                                <XMarkIcon className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div> */}

                    {/* BENTO CARD 4: FIRMA DIGITAL AUTÓGRAFA (7 COLS - KEY REQUIREMENT) */}
                    <div className="gsap-bento-card col-span-12 lg:col-span-7 rounded-3xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 shadow-xl backdrop-blur-xl space-y-4 hover:border-slate-700/80 transition-colors">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center">
                                    <PencilSquareIcon className="w-4 h-4" />
                                </div>
                                <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                                    {t.signatureTitle}
                                </h2>
                            </div>

                            <div className="flex items-center gap-2">
                                {hasSignature ? (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-lime-400 bg-lime-500/15 border border-lime-500/30 px-2.5 py-0.5 rounded-full">
                                        <CheckCircleIcon className="w-3.5 h-3.5" />
                                        {t.signatureRegistered}
                                    </span>
                                ) : (
                                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                        {t.signatureRequired}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Instructions and Active Mode Pill (Placed OUTSIDE the canvas so it never blocks drawing) */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs text-slate-400">
                                {t.signatureInstructions}
                            </p>
                            {isPadActive ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lime-500/15 border border-lime-500/30 text-[11px] font-bold text-lime-400 shrink-0 shadow-sm animate-in fade-in zoom-in-95 duration-150">
                                    <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
                                    <span>{t.signatureActiveMode}</span>
                                </span>
                            ) : null}
                        </div>

                        {/* Strictly Delimited Signature Frame */}
                        <div
                            className={`relative w-full rounded-2xl bg-slate-950 border transition-all duration-300 overflow-hidden shadow-inner ${isPadActive
                                    ? 'border-lime-500/70 shadow-[0_0_25px_rgba(163,230,53,0.15)] ring-2 ring-lime-500/20'
                                    : hasSignature
                                        ? 'border-emerald-500/50'
                                        : 'border-slate-800 hover:border-slate-700'
                                }`}
                        >
                            {/* Inner Viewport */}
                            <div className="relative w-full h-44 sm:h-52 bg-slate-950 select-none overflow-hidden">
                                {/* Viewfinder Reticle Corners for strict boundary delimitation */}
                                <div className={`pointer-events-none absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t-2 border-l-2 rounded-tl-xs transition-colors z-10 ${isPadActive ? 'border-lime-400' : 'border-slate-700'}`} />
                                <div className={`pointer-events-none absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t-2 border-r-2 rounded-tr-xs transition-colors z-10 ${isPadActive ? 'border-lime-400' : 'border-slate-700'}`} />
                                <div className={`pointer-events-none absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b-2 border-l-2 rounded-bl-xs transition-colors z-10 ${isPadActive ? 'border-lime-400' : 'border-slate-700'}`} />
                                <div className={`pointer-events-none absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b-2 border-r-2 rounded-br-xs transition-colors z-10 ${isPadActive ? 'border-lime-400' : 'border-slate-700'}`} />

                                {/* Subtle Dotted Baseline Guide */}
                                <div className="pointer-events-none absolute bottom-5 left-6 right-6 border-b border-dashed border-slate-700/60 flex items-center justify-between text-[10px] text-slate-500 font-mono select-none z-0">
                                    <span className="flex items-center gap-1.5">
                                        <span className="text-lime-400 font-bold">✕</span> {t.signatureLine}
                                    </span>
                                    <span className="text-[9px] uppercase tracking-widest text-slate-600 hidden sm:inline">Pad Digital</span>
                                </div>

                                {/* When locked/resting with signature: SHOW THE RENDERED IMAGE. It NEVER disappears on mobile resize/keyboard/form edits! */}
                                {!isPadActive && hasSignature && savedFirma ? (
                                    <div
                                        onClick={handleEditSignature}
                                        className="w-full h-full flex items-center justify-center p-3 relative z-1 cursor-pointer"
                                    >
                                        <img
                                            src={savedFirma}
                                            alt="Firma Registrada"
                                            className="max-h-full max-w-full object-contain pointer-events-none drop-shadow-[0_0_8px_rgba(163,230,53,0.3)]"
                                        />
                                    </div>
                                ) : (
                                    /* Interactive Signature Canvas */
                                    isMounted ? (
                                        <SignatureCanvas
                                            ref={sigCanvasRef}
                                            penColor="#a3e635"
                                            velocityFilterWeight={0.7}
                                            minDistance={2.5}
                                            minWidth={1.8}
                                            maxWidth={3.8}
                                            clearOnResize={false}
                                            onBegin={() => {
                                                if (!isPadActive) setIsPadActive(true);
                                            }}
                                            onEnd={handleCaptureSignature}
                                            canvasProps={{
                                                className: `w-full h-full cursor-crosshair block relative z-1 ${!isPadActive ? 'pointer-events-none' : 'pointer-events-auto'}`,
                                                style: {
                                                    touchAction: isPadActive ? 'none' : 'pan-y',
                                                },
                                            }}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs gap-2">
                                            <Spinner size="sm" color="success" />
                                            <span>{t.signatureInit}</span>
                                        </div>
                                    )
                                )}

                                {/* Subtle non-interactive watermark when inactive (pointer-events-none ensures NO touch/clicks on canvas) */}
                                {!isPadActive && !hasSignature && (
                                    <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center select-none text-slate-600 gap-1 p-4 text-center">
                                        <PencilSquareIcon className="w-6 h-6 stroke-1 text-slate-700/80" />
                                        <span className="text-xs font-medium text-slate-500">
                                            {t.signatureInactiveWatermark}
                                        </span>
                                    </div>
                                )}

                                {/* Locked Signature Badge (When hasSignature and !isPadActive) */}
                                {!isPadActive && hasSignature && (
                                    <div
                                        onClick={handleEditSignature}
                                        className="absolute inset-0 z-20 flex items-end justify-center pb-2 bg-transparent cursor-pointer group select-none"
                                    >
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/95 border border-slate-700/80 text-[10px] text-slate-300 group-hover:border-lime-500/40 group-hover:text-lime-300 backdrop-blur-md transition-all shadow-md">
                                            <LockClosedIcon className="w-3 h-3 text-emerald-400" />
                                            {t.signatureLockedBadge}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Canvas Bottom Action Controls (Delimited outside the drawing canvas) */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                                {!isPadActive && !hasSignature ? (
                                    <button
                                        type="button"
                                        onClick={() => setIsPadActive(true)}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-linear-to-r from-lime-400 via-emerald-400 to-teal-400 text-slate-950 font-bold text-xs shadow-[0_0_15px_rgba(163,230,53,0.35)] hover:shadow-[0_0_20px_rgba(163,230,53,0.5)] transition-all active:scale-95 cursor-pointer shrink-0"
                                    >
                                        <PencilSquareIcon className="w-3.5 h-3.5" />
                                        <span>{t.signatureActivateBtn}</span>
                                    </button>
                                ) : isPadActive ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            handleCaptureSignature();
                                            setIsPadActive(false);
                                        }}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-lime-500/15 hover:bg-lime-500/25 border border-lime-500/30 text-xs font-semibold text-lime-400 transition-all active:scale-95 cursor-pointer shadow-xs"
                                    >
                                        <LockClosedIcon className="w-3.5 h-3.5" />
                                        <span>{t.signatureLockBtn}</span>
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleEditSignature}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-all active:scale-95 cursor-pointer shadow-xs"
                                    >
                                        <PencilSquareIcon className="w-3.5 h-3.5" />
                                        <span>{t.signatureEditBtn}</span>
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={handleClearSignature}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-300 hover:text-white transition-all active:scale-95 cursor-pointer shadow-xs"
                                >
                                    <ArrowPathIcon className="w-3.5 h-3.5" />
                                    <span>{t.clearSignature}</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={handleOpenSignatureModal}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-lime-500/15 border border-slate-700/80 hover:border-lime-500/30 text-xs font-semibold text-slate-300 hover:text-lime-300 transition-all active:scale-95 cursor-pointer shadow-xs"
                                >
                                    <ArrowsPointingOutIcon className="w-3.5 h-3.5" />
                                    <span>{t.signatureExpandBtn}</span>
                                </button>
                            </div>

                            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                                {hasSignature ? (
                                    <>
                                        <CheckCircleIcon className="w-3.5 h-3.5 text-lime-400 shrink-0" />
                                        <span className="text-lime-300 font-medium">{t.signatureCapturedTip}</span>
                                    </>
                                ) : (
                                    <span>{t.signatureDrawTip}</span>
                                )}
                            </span>
                        </div>

                        {/* Legal Disclaimer */}
                        <p className="text-[11px] text-slate-500 leading-normal pt-1">
                            {t.signatureDisclaimer}
                        </p>
                    </div>
                </div>

                {/* 4. ACTION (HERO CTA / SUBMISSION BAR) */}
                <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-800/80">
                    <div className="text-center sm:text-left">
                        <p className="text-xs text-slate-400">
                            {t.formForPassenger} <strong className="text-white">{t.passenger} #{person}</strong>
                        </p>
                        <p className="text-[11px] text-slate-500">
                            {t.instantNotice}
                        </p>
                    </div>

                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-linear-to-r from-lime-400 via-emerald-400 to-teal-400 text-slate-950 font-extrabold text-sm sm:text-base shadow-[0_0_25px_rgba(132,204,22,0.35)] hover:shadow-[0_0_35px_rgba(132,204,22,0.5)] transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
                    >
                        {isSubmitting ? (
                            <>
                                <Spinner size="sm" color="default" />
                                <span>{t.savingBtn}</span>
                            </>
                        ) : (
                            <>
                                <CheckBadgeIcon className="w-5 h-5 text-slate-950" />
                                <span>{t.submitBtn}</span>
                            </>
                        )}
                    </Button>
                </div>
            </form>

            {/* Lightbox / Modal de vista previa de imagen adjunta */}
            {showFullImageModal && fileInfo?.previewUrl && (
                <div
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
                    onClick={() => setShowFullImageModal(false)}
                >
                    <div className="relative max-w-2xl max-h-[85vh] bg-slate-900 p-2.5 rounded-3xl border border-slate-700 shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setShowFullImageModal(false)}
                            className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-slate-800 border border-slate-600 text-white flex items-center justify-center hover:bg-slate-700 cursor-pointer shadow-md"
                        >
                            <XMarkIcon className="w-5 h-5" />
                        </button>
                        <img
                            src={fileInfo.previewUrl}
                            alt="Documento ampliado"
                            className="max-h-[80vh] w-auto object-contain rounded-2xl"
                        />
                    </div>
                </div>
            )}

            {/* Modal de Firma Digital en Pantalla Completa / Ampliada para Celulares */}
            <AnimatePresence>
                {showSignatureModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/90 backdrop-blur-md"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) {
                                setShowSignatureModal(false);
                            }
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl flex flex-col gap-4 overflow-hidden"
                        >
                            {/* Modal Header */}
                            <div className="flex items-start justify-between border-b border-slate-800 pb-3.5">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center shrink-0">
                                        <PencilSquareIcon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-base sm:text-lg font-bold text-white">
                                            {t.signatureModalTitle}
                                        </h3>
                                        <p className="text-xs text-slate-400">
                                            {t.signatureModalDesc}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowSignatureModal(false)}
                                    className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                >
                                    <XMarkIcon className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Modal Canvas Viewport */}
                            <div className="relative w-full rounded-2xl bg-slate-950 border border-lime-500/40 shadow-inner overflow-hidden">
                                <div className="relative w-full h-64 sm:h-80 bg-slate-950">
                                    {/* Viewfinder Reticle Corners */}
                                    <div className="pointer-events-none absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-lime-400 rounded-tl-xs z-10" />
                                    <div className="pointer-events-none absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-lime-400 rounded-tr-xs z-10" />
                                    <div className="pointer-events-none absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-lime-400 rounded-bl-xs z-10" />
                                    <div className="pointer-events-none absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-lime-400 rounded-br-xs z-10" />

                                    {/* Baseline Guide */}
                                    <div className="pointer-events-none absolute bottom-7 left-8 right-8 border-b border-dashed border-slate-700/80 flex items-center justify-between text-[11px] text-slate-500 font-mono select-none z-0">
                                        <span className="flex items-center gap-1.5">
                                            <span className="text-lime-400 font-bold">✕</span> {t.signatureLine}
                                        </span>
                                        <span className="text-[10px] uppercase tracking-widest text-slate-600">Pad de Alta Precisión</span>
                                    </div>

                                    <SignatureCanvas
                                        ref={modalSigCanvasRef}
                                        penColor="#a3e635"
                                        velocityFilterWeight={0.7}
                                        minDistance={2}
                                        minWidth={2}
                                        maxWidth={4.5}
                                        clearOnResize={false}
                                        canvasProps={{
                                            className: 'w-full h-full cursor-crosshair block relative z-1',
                                            style: { touchAction: 'none' },
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Modal Footer Controls */}
                            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={handleClearModalSignature}
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-all active:scale-95 cursor-pointer"
                                >
                                    <ArrowPathIcon className="w-4 h-4" />
                                    <span>{t.clearSignature}</span>
                                </button>

                                <div className="w-full sm:w-auto flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowSignatureModal(false)}
                                        className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-all active:scale-95 cursor-pointer text-center"
                                    >
                                        {t.signatureCancelBtn}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleSaveModalSignature}
                                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-linear-to-r from-lime-400 via-emerald-400 to-teal-400 text-slate-950 font-bold text-xs sm:text-sm shadow-[0_0_20px_rgba(132,204,22,0.35)] hover:shadow-[0_0_25px_rgba(132,204,22,0.5)] transition-all active:scale-95 cursor-pointer"
                                    >
                                        <CheckIcon className="w-4 h-4" />
                                        <span>{t.signatureConfirmBtn}</span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default FormHuesped;