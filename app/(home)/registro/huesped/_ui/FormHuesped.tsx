'use client';

import React, { useRef, useState, useEffect, useMemo } from 'react';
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
    ArrowPathIcon,
    ArrowsPointingOutIcon,
    CheckBadgeIcon,
    CheckCircleIcon,
    CheckIcon,
    ChevronDownIcon,
    LockClosedIcon,
    PencilSquareIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import { Controller, useForm } from 'react-hook-form';
import { registrarHuespedTemporalAction } from '@/server/actions/hospedaje/registrar-temporal-huesped-action';
import SignatureCanvas from 'react-signature-canvas';
import { Language, translations } from './translations';

export interface FormHuespedProps {
    token: string;
    person: number;
    roomId: string;
    tiposDocumento: TipoDocumento[];
    paises: Pais[];
    roomNumber?: string | number;
    roomType?: string;
    maxPersonas?: number;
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
    paisResidencia?: string;
}

const CONTROL_BASE_CLASS =
    'h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 outline-none focus:border-zinc-900 transition-colors';

const SELECT_BASE_CLASS =
    'col-start-1 row-start-1 h-10 w-full appearance-none rounded-md border border-zinc-300 bg-white pl-3 pr-8 text-sm text-zinc-950 outline-none focus:border-zinc-900 transition-colors';

const LABEL_CLASS = 'text-xs font-medium text-zinc-800';

const SIGNATURE_INK_COLOR = '#09090b';

const MODAL_DIALOG_CLASS =
    'relative w-full max-w-2xl rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 shadow-xl flex flex-col gap-4 overflow-hidden'; // taste-skill-ignore

const FormHuesped: React.FC<FormHuespedProps> = ({
    token,
    person,
    roomId,
    tiposDocumento = [],
    paises = [],
    roomNumber,
    roomType,
}) => {
    const sigCanvasRef = useRef<SignatureCanvas | null>(null);
    const modalSigCanvasRef = useRef<SignatureCanvas | null>(null);

    const [isMounted, setIsMounted] = useState(false);
    const [lang, setLang] = useState<Language>('es');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [hasSignature, setHasSignature] = useState(false);
    const [isPadActive, setIsPadActive] = useState(false);
    const [showSignatureModal, setShowSignatureModal] = useState(false);
    const [savedFirma, setSavedFirma] = useState<string>('');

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
        } catch {
            // ignore storage restrictions
        }
    }, []);

    useEffect(() => {
        if (!showSignatureModal) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setShowSignatureModal(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [showSignatureModal]);

    const handleSetLang = (newLang: Language) => {
        setLang(newLang);
        try {
            localStorage.setItem('huesped_preferred_lang', newLang);
        } catch {
            // ignore storage restrictions
        }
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
            paisResidencia: '',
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
        const found = tiposDocumento.find((doc) => doc.id === selectedTipoDocumentoId);
        return (found?.nombre ?? '').trim().toLowerCase();
    }, [selectedTipoDocumentoId, tiposDocumento]);

    const isPasaporteSelected = /pasaporte|passport/.test(selectedDocName);
    const isPeruLockedDoc =
        selectedDocName === 'dni' ||
        selectedDocName.includes('extranj') ||
        selectedDocName.includes('extrang') ||
        selectedDocName === 'ce';

    // Bloqueados si no hay tipo de documento elegido o si no es Pasaporte (DNI / Carnet de extranjería quedan fijos en Perú)
    const isCountryFieldsDisabled = !selectedTipoDocumentoId || !isPasaporteSelected;

    const handleTipoDocumentoChange = (newDocId: string) => {
        const found = tiposDocumento.find((doc) => doc.id === newDocId);
        const docName = (found?.nombre ?? '').trim().toLowerCase();
        const nextIsPeruLocked =
            docName === 'dni' ||
            docName.includes('extranj') ||
            docName.includes('extrang') ||
            docName === 'ce';
        const nextIsPasaporte = /pasaporte|passport/.test(docName);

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
        } catch {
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
                } catch {
                    // ignore restore error on canvas resize
                }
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
                } catch {
                    // ignore restore error
                }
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
                } catch {
                    // ignore sync error
                }
            }
            setShowSignatureModal(false);
        } catch {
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
                roomId,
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
                paisResidencia: values.paisResidencia,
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
                    description: lang === 'es' ? res.msg || t.toastFailedDesc : t.toastFailedDesc,
                    color: 'danger',
                });
            }
        } catch {
            addToast({
                title: t.toastServerErrorTitle,
                description: t.toastServerErrorDesc,
                color: 'danger',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const passengerRoleLabel = person === 1 ? t.holder : t.companion;
    const passengerBadgeText = `${t.passenger} #${person} ${passengerRoleLabel}`;
    const roomSummaryText = `${t.room} ${roomNumber || '—'}${roomType ? ` · ${roomType}` : ''}`;

    // Success State View
    if (isSubmitted) {
        return (
            <section
                aria-label={t.checkInVerified}
                className="w-full max-w-xl mx-auto py-8 sm:py-12"
            >
                <div className="rounded-lg border border-zinc-200 bg-white p-6 sm:p-8 space-y-6 text-center">
                    <div className="size-12 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                        <CheckBadgeIcon className="size-6" />
                    </div>

                    <div className="space-y-2">
                        <span className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-900">
                            {t.checkInVerified}
                        </span>

                        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">
                            {t.successTitle(person)}
                        </h1>

                        <p className="text-sm text-zinc-600 max-w-md mx-auto leading-relaxed">
                            {t.successDesc}{' '}
                            <strong className="font-medium text-zinc-950">
                                {t.successRoom} {roomNumber || '—'}
                            </strong>
                            .
                        </p>
                    </div>

                    <dl className="rounded-md border border-zinc-200 bg-zinc-50 divide-y divide-zinc-200 text-left">
                        <div className="px-4 py-3 flex items-center justify-between gap-4">
                            <dt className="text-xs text-zinc-600">{t.titularLabel}</dt>
                            <dd className="text-sm font-medium text-zinc-950 truncate">
                                {watch('nombreCompleto')?.trim() || t.guestFallback}
                            </dd>
                        </div>
                        <div className="px-4 py-3 flex items-center justify-between gap-4">
                            <dt className="text-xs text-zinc-600">{t.documentLabel}</dt>
                            <dd className="text-sm font-medium text-zinc-950 tabular-nums">
                                {watch('numeroDocumento') || '—'}
                            </dd>
                        </div>
                    </dl>

                    <p className="text-xs text-zinc-600 leading-relaxed">{t.successFootnote}</p>
                </div>
            </section>
        );
    }

    return (
        <div className="w-full space-y-6 pb-12">
            {/* Top Context Bar */}
            <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200">
                <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold text-zinc-950 truncate">{t.hotelName}</p>
                    <p className="text-xs text-zinc-600 truncate tabular-nums">
                        {roomSummaryText} · {passengerBadgeText}
                    </p>
                </div>

                <div
                    role="group"
                    aria-label="Language"
                    className="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-100 p-1 shrink-0"
                >
                    {(
                        [
                            { code: 'es' as const, label: 'ES', title: 'Español' },
                            { code: 'en' as const, label: 'EN', title: 'English' },
                            { code: 'pt' as const, label: 'PT', title: 'Português' },
                        ] as const
                    ).map((item) => {
                        const isActive = lang === item.code;
                        return (
                            <button
                                key={item.code}
                                type="button"
                                onClick={() => handleSetLang(item.code)}
                                aria-pressed={isActive}
                                title={item.title}
                                className={`h-7 px-2.5 rounded text-xs font-medium transition-colors cursor-pointer ${isActive
                                    ? 'bg-white text-zinc-950 border border-zinc-200'
                                    : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                                    }`}
                            >
                                {item.label}
                            </button>
                        );
                    })}
                </div>
            </header>

            {/* Page Title */}
            <div className="space-y-1.5">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                    {t.heroTitle}
                </h1>
                <p className="text-sm text-zinc-600 max-w-2xl leading-relaxed">{t.heroSubtitle}</p>
            </div>

            <form id="formHuespedClient" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Panel 1: Personal Information & ID */}
                <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200">
                        <h2 className="text-base font-semibold text-zinc-950">
                            {t.personalInfoTitle}
                        </h2>
                        <span className="text-xs text-zinc-600">{t.requiredBadge}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                        <div className="sm:col-span-6 flex flex-col gap-1.5">
                            <label htmlFor="tipoDocumentoId" className={LABEL_CLASS}>
                                {t.docType} <span className="text-rose-700">*</span>
                            </label>
                            <Controller
                                control={control}
                                name="tipoDocumentoId"
                                rules={{ required: t.valDocType }}
                                render={({ field: { value, onChange } }) => (
                                    <div className="relative grid grid-cols-1">
                                        <select
                                            id="tipoDocumentoId"
                                            className={SELECT_BASE_CLASS}
                                            value={value}
                                            onChange={(e) => {
                                                const newDocId = e.target.value;
                                                onChange(newDocId);
                                                handleTipoDocumentoChange(newDocId);
                                            }}
                                        >
                                            <option value="" disabled className="bg-white text-zinc-500">
                                                {t.docTypeSelect}
                                            </option>
                                            {tiposDocumento.map((tipo) => (
                                                <option
                                                    key={tipo.id}
                                                    value={tipo.id}
                                                    className="bg-white text-zinc-950"
                                                >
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
                            {errors.tipoDocumentoId && (
                                <span className="text-xs text-rose-700">
                                    {errors.tipoDocumentoId.message}
                                </span>
                            )}
                        </div>

                        <div className="sm:col-span-6 flex flex-col gap-1.5">
                            <label htmlFor="numeroDocumento" className={LABEL_CLASS}>
                                {t.docNumber} <span className="text-rose-700">*</span>
                            </label>
                            <Controller
                                control={control}
                                name="numeroDocumento"
                                rules={{ required: t.valDocNumber }}
                                render={({ field: { value, onChange } }) => (
                                    <input
                                        id="numeroDocumento"
                                        type="text"
                                        placeholder={t.docNumberPlaceholder}
                                        className={`${CONTROL_BASE_CLASS} tabular-nums`}
                                        value={value}
                                        onChange={onChange}
                                    />
                                )}
                            />
                            {errors.numeroDocumento && (
                                <span className="text-xs text-rose-700">
                                    {errors.numeroDocumento.message}
                                </span>
                            )}
                        </div>

                        <div className="sm:col-span-12 flex flex-col gap-1.5">
                            <label htmlFor="nombreCompleto" className={LABEL_CLASS}>
                                {t.fullName} <span className="text-rose-700">*</span>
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
                                        className={CONTROL_BASE_CLASS}
                                        value={value}
                                        onChange={onChange}
                                    />
                                )}
                            />
                            {errors.nombreCompleto && (
                                <span className="text-xs text-rose-700">
                                    {errors.nombreCompleto.message}
                                </span>
                            )}
                        </div>

                        <div className="sm:col-span-6 flex flex-col gap-1.5">
                            <label htmlFor="edad" className={LABEL_CLASS}>
                                {t.age} <span className="text-rose-700">*</span>
                            </label>
                            <Controller
                                control={control}
                                name="edad"
                                rules={{ required: t.valAge }}
                                render={({ field: { value, onChange } }) => (
                                    <input
                                        id="edad"
                                        type="number"
                                        min={0}
                                        max={120}
                                        placeholder={t.agePlaceholder}
                                        className={`${CONTROL_BASE_CLASS} tabular-nums`}
                                        value={value ?? ''}
                                        onChange={(e) => {
                                            const v = e.target.value;
                                            onChange(v === '' ? undefined : Number(v));
                                        }}
                                    />
                                )}
                            />
                            {errors.edad && (
                                <span className="text-xs text-rose-700">{errors.edad.message}</span>
                            )}
                        </div>

                        <div className="sm:col-span-6 flex flex-col gap-1.5">
                            <label htmlFor="genero" className={LABEL_CLASS}>
                                {t.gender} <span className="text-rose-700">*</span>
                            </label>
                            <Controller
                                control={control}
                                name="genero"
                                render={({ field: { value, onChange } }) => (
                                    <div className="relative grid grid-cols-1">
                                        <select
                                            id="genero"
                                            className={SELECT_BASE_CLASS}
                                            value={value || 'M'}
                                            onChange={onChange}
                                        >
                                            <option value="M" className="bg-white text-zinc-950">
                                                {t.genderMale}
                                            </option>
                                            <option value="F" className="bg-white text-zinc-950">
                                                {t.genderFemale}
                                            </option>
                                            <option value="O" className="bg-white text-zinc-950">
                                                {t.genderOther}
                                            </option>
                                        </select>
                                        <ChevronDownIcon
                                            aria-hidden="true"
                                            className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-zinc-500"
                                        />
                                    </div>
                                )}
                            />
                        </div>

                        <div className="sm:col-span-6 flex flex-col gap-1.5">
                            <label className={LABEL_CLASS}>
                                {t.country} <span className="text-rose-700">*</span>
                            </label>
                            <Controller
                                control={control}
                                name="pais"
                                rules={{ required: t.valCountry }}
                                render={({ field: { value, onChange } }) => (
                                    <Autocomplete
                                        aria-label={t.country}
                                        size="sm"
                                        isDisabled={isCountryFieldsDisabled}
                                        isClearable={!isCountryFieldsDisabled}
                                        placeholder={t.countryPlaceholder}
                                        onSelectionChange={(val) => {
                                            if (isCountryFieldsDisabled) return;
                                            onChange(val ? String(val) : '');
                                        }}
                                        defaultItems={paises}
                                        selectedKey={value || null}
                                        selectorButtonProps={{ className: 'text-zinc-500' }}
                                        clearButtonProps={{ className: 'text-zinc-500' }}
                                        inputProps={{
                                            classNames: {
                                                inputWrapper: isCountryFieldsDisabled
                                                    ? 'h-10 min-h-10 rounded-md border border-zinc-200 bg-zinc-100 shadow-none px-3 cursor-not-allowed'
                                                    : 'h-10 min-h-10 rounded-md border border-zinc-300 bg-white data-[hover=true]:bg-white group-data-[focus=true]:bg-white group-data-[focus=true]:border-zinc-900 shadow-none px-3',
                                                input: isCountryFieldsDisabled
                                                    ? 'text-sm text-zinc-700 placeholder:text-zinc-500 cursor-not-allowed'
                                                    : 'text-sm text-zinc-950 placeholder:text-zinc-500',
                                            },
                                        }}
                                        popoverProps={{
                                            classNames: {
                                                content:
                                                    'bg-white border border-zinc-200 text-zinc-950',
                                            },
                                        }}
                                        listboxProps={{
                                            itemClasses: {
                                                base: 'text-zinc-900 data-[hover=true]:bg-zinc-100 data-[selectable=true]:focus:bg-zinc-100',
                                            },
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
                            {errors.pais && (
                                <span className="text-xs text-rose-700">{errors.pais.message}</span>
                            )}
                        </div>

                        <div className="sm:col-span-6 flex flex-col gap-1.5">
                            <label className={LABEL_CLASS}>
                                {t.residenceCountry} <span className="text-rose-700">*</span>
                            </label>
                            <Controller
                                control={control}
                                name="paisResidencia"
                                rules={{ required: t.valResidenceCountry }}
                                render={({ field: { value, onChange } }) => (
                                    <Autocomplete
                                        aria-label={t.residenceCountry}
                                        size="sm"
                                        isDisabled={isCountryFieldsDisabled}
                                        isClearable={!isCountryFieldsDisabled}
                                        placeholder={t.residenceCountryPlaceholder}
                                        onSelectionChange={(val) => {
                                            if (isCountryFieldsDisabled) return;
                                            onChange(val ? String(val) : '');
                                        }}
                                        defaultItems={paises}
                                        selectedKey={value || null}
                                        selectorButtonProps={{ className: 'text-zinc-500' }}
                                        clearButtonProps={{ className: 'text-zinc-500' }}
                                        inputProps={{
                                            classNames: {
                                                inputWrapper: isCountryFieldsDisabled
                                                    ? 'h-10 min-h-10 rounded-md border border-zinc-200 bg-zinc-100 shadow-none px-3 cursor-not-allowed'
                                                    : 'h-10 min-h-10 rounded-md border border-zinc-300 bg-white data-[hover=true]:bg-white group-data-[focus=true]:bg-white group-data-[focus=true]:border-zinc-900 shadow-none px-3',
                                                input: isCountryFieldsDisabled
                                                    ? 'text-sm text-zinc-700 placeholder:text-zinc-500 cursor-not-allowed'
                                                    : 'text-sm text-zinc-950 placeholder:text-zinc-500',
                                            },
                                        }}
                                        popoverProps={{
                                            classNames: {
                                                content:
                                                    'bg-white border border-zinc-200 text-zinc-950',
                                            },
                                        }}
                                        listboxProps={{
                                            itemClasses: {
                                                base: 'text-zinc-900 data-[hover=true]:bg-zinc-100 data-[selectable=true]:focus:bg-zinc-100',
                                            },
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
                            {errors.paisResidencia && (
                                <span className="text-xs text-rose-700">
                                    {errors.paisResidencia.message}
                                </span>
                            )}
                        </div>

                        <div className="sm:col-span-6 md:col-span-4 flex flex-col gap-1.5">
                            <label htmlFor="ciudad" className={LABEL_CLASS}>
                                {t.city}
                            </label>
                            <Controller
                                control={control}
                                name="ciudad"
                                render={({ field: { value, onChange } }) => (
                                    <input
                                        id="ciudad"
                                        type="text"
                                        placeholder={t.cityPlaceholder}
                                        className={CONTROL_BASE_CLASS}
                                        value={value}
                                        onChange={onChange}
                                    />
                                )}
                            />
                        </div>

                        <div className="sm:col-span-6 md:col-span-4 flex flex-col gap-1.5">
                            <label htmlFor="telefono" className={LABEL_CLASS}>
                                {t.phone} <span className="text-rose-700">*</span>
                            </label>
                            <Controller
                                control={control}
                                name="telefono"
                                rules={{ required: t.valPhone }}
                                render={({ field: { value, onChange } }) => (
                                    <input
                                        id="telefono"
                                        type="tel"
                                        placeholder={t.phonePlaceholder}
                                        className={`${CONTROL_BASE_CLASS} tabular-nums`}
                                        value={value}
                                        onChange={onChange}
                                    />
                                )}
                            />
                            {errors.telefono && (
                                <span className="text-xs text-rose-700">{errors.telefono.message}</span>
                            )}
                        </div>

                        <div className="sm:col-span-12 md:col-span-4 flex flex-col gap-1.5">
                            <label htmlFor="email" className={LABEL_CLASS}>
                                {t.email}
                            </label>
                            <Controller
                                control={control}
                                name="email"
                                render={({ field: { value, onChange } }) => (
                                    <input
                                        id="email"
                                        type="email"
                                        placeholder={t.emailPlaceholder}
                                        className={CONTROL_BASE_CLASS}
                                        value={value}
                                        onChange={onChange}
                                    />
                                )}
                            />
                        </div>
                    </div>
                </section>

                {/* Panel 2: Origin & Itinerary */}
                <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200">
                        <h2 className="text-base font-semibold text-zinc-950">{t.itineraryTitle}</h2>
                        <span className="text-xs text-zinc-600">{t.stayBadge}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                        <div className="sm:col-span-8 flex flex-col gap-1.5">
                            <label htmlFor="direccion" className={LABEL_CLASS}>
                                {t.address}
                            </label>
                            <Controller
                                control={control}
                                name="direccion"
                                render={({ field: { value, onChange } }) => (
                                    <input
                                        id="direccion"
                                        type="text"
                                        placeholder={t.addressPlaceholder}
                                        className={CONTROL_BASE_CLASS}
                                        value={value}
                                        onChange={onChange}
                                    />
                                )}
                            />
                        </div>

                        <div className="sm:col-span-4 flex flex-col gap-1.5">
                            <label htmlFor="motivoViaje" className={LABEL_CLASS}>
                                {t.motive}
                            </label>
                            <Controller
                                control={control}
                                name="motivoViaje"
                                render={({ field: { value, onChange } }) => (
                                    <div className="relative grid grid-cols-1">
                                        <select
                                            id="motivoViaje"
                                            className={SELECT_BASE_CLASS}
                                            value={value || 'turismo'}
                                            onChange={onChange}
                                        >
                                            <option
                                                value="turismo"
                                                className="bg-white text-zinc-950"
                                            >
                                                {t.motiveTourism}
                                            </option>
                                            <option
                                                value="negocios"
                                                className="bg-white text-zinc-950"
                                            >
                                                {t.motiveBusiness}
                                            </option>
                                            <option value="otro" className="bg-white text-zinc-950">
                                                {t.motiveOther}
                                            </option>
                                        </select>
                                        <ChevronDownIcon
                                            aria-hidden="true"
                                            className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-zinc-500"
                                        />
                                    </div>
                                )}
                            />
                        </div>

                        <div className="sm:col-span-6 flex flex-col gap-1.5">
                            <label htmlFor="procedencia" className={LABEL_CLASS}>
                                {t.origin}
                            </label>
                            <Controller
                                control={control}
                                name="procedencia"
                                render={({ field: { value, onChange } }) => (
                                    <input
                                        id="procedencia"
                                        type="text"
                                        placeholder={t.originPlaceholder}
                                        className={CONTROL_BASE_CLASS}
                                        value={value}
                                        onChange={onChange}
                                    />
                                )}
                            />
                        </div>

                        <div className="sm:col-span-6 flex flex-col gap-1.5">
                            <label htmlFor="destino" className={LABEL_CLASS}>
                                {t.destination}
                            </label>
                            <Controller
                                control={control}
                                name="destino"
                                render={({ field: { value, onChange } }) => (
                                    <input
                                        id="destino"
                                        type="text"
                                        placeholder={t.destinationPlaceholder}
                                        className={CONTROL_BASE_CLASS}
                                        value={value}
                                        onChange={onChange}
                                    />
                                )}
                            />
                        </div>

                        <div className="sm:col-span-12 flex flex-col gap-1.5">
                            <label htmlFor="medioTransporte" className={LABEL_CLASS}>
                                {t.transport}
                            </label>
                            <Controller
                                control={control}
                                name="medioTransporte"
                                render={({ field: { value, onChange } }) => (
                                    <input
                                        id="medioTransporte"
                                        type="text"
                                        placeholder={t.transportPlaceholder}
                                        className={CONTROL_BASE_CLASS}
                                        value={value}
                                        onChange={onChange}
                                    />
                                )}
                            />
                        </div>
                    </div>
                </section>

                {/* Panel 3: Digital Signature */}
                <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-200">
                        <h2 className="text-base font-semibold text-zinc-950">{t.signatureTitle}</h2>

                        {hasSignature ? (
                            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-900">
                                <CheckCircleIcon className="size-3.5 text-emerald-700" />
                                {t.signatureRegistered}
                            </span>
                        ) : (
                            <span className="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
                                {t.signatureRequired}
                            </span>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-zinc-600">{t.signatureInstructions}</p>
                        {isPadActive && (
                            <span className="text-xs font-medium text-zinc-900">
                                {t.signatureActiveMode}
                            </span>
                        )}
                    </div>

                    {/* Signature Viewport */}
                    <div
                        className={`relative w-full rounded-md border overflow-hidden transition-colors ${isPadActive
                            ? 'border-zinc-900 bg-white'
                            : hasSignature
                                ? 'border-emerald-300 bg-white'
                                : 'border-zinc-300 bg-zinc-50'
                            }`}
                    >
                        <div className="relative w-full h-44 sm:h-52 select-none overflow-hidden">
                            {/* Baseline Guide */}
                            <div className="pointer-events-none absolute bottom-5 left-6 right-6 border-b border-dashed border-zinc-300 flex items-center justify-between text-xs text-zinc-500 select-none z-0">
                                <span>{t.signatureLine}</span>
                            </div>

                            {!isPadActive && hasSignature && savedFirma ? (
                                <div
                                    role="button"
                                    tabIndex={0}
                                    onClick={handleEditSignature}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            handleEditSignature();
                                        }
                                    }}
                                    className="w-full h-full flex items-center justify-center p-4 relative z-10 cursor-pointer"
                                    aria-label={t.signatureEditBtn}
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={savedFirma}
                                        alt={t.signatureRegistered}
                                        className="max-h-full max-w-full object-contain pointer-events-none"
                                    />
                                </div>
                            ) : isMounted ? (
                                <SignatureCanvas
                                    ref={sigCanvasRef}
                                    penColor={SIGNATURE_INK_COLOR}
                                    velocityFilterWeight={0.7}
                                    minDistance={2.5}
                                    minWidth={1.8}
                                    maxWidth={3.6}
                                    clearOnResize={false}
                                    onBegin={() => {
                                        if (!isPadActive) setIsPadActive(true);
                                    }}
                                    onEnd={handleCaptureSignature}
                                    canvasProps={{
                                        className: `w-full h-full cursor-crosshair block relative z-10 ${!isPadActive ? 'pointer-events-none' : 'pointer-events-auto'
                                            }`,
                                        style: {
                                            touchAction: isPadActive ? 'none' : 'pan-y',
                                        },
                                    }}
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs gap-2">
                                    <Spinner size="sm" color="default" />
                                    <span>{t.signatureInit}</span>
                                </div>
                            )}

                            {!isPadActive && !hasSignature && (
                                <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center select-none gap-1.5 p-4 text-center">
                                    <PencilSquareIcon className="size-5 text-zinc-500" />
                                    <span className="text-xs text-zinc-600">
                                        {t.signatureInactiveWatermark}
                                    </span>
                                </div>
                            )}

                            {!isPadActive && hasSignature && (
                                <div className="pointer-events-none absolute bottom-2 right-3 z-20">
                                    <span className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white/95 px-2.5 py-1 text-xs text-zinc-700">
                                        <LockClosedIcon className="size-3.5 text-emerald-700" />
                                        {t.signatureLockedBadge}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Canvas Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                            {!isPadActive && !hasSignature ? (
                                <button
                                    type="button"
                                    onClick={() => setIsPadActive(true)}
                                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-medium text-zinc-900 transition-colors cursor-pointer"
                                >
                                    <PencilSquareIcon className="size-4 text-zinc-600" />
                                    <span>{t.signatureActivateBtn}</span>
                                </button>
                            ) : isPadActive ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        handleCaptureSignature();
                                        setIsPadActive(false);
                                    }}
                                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-zinc-900 hover:bg-zinc-800 text-xs font-semibold text-white transition-colors cursor-pointer"
                                >
                                    <LockClosedIcon className="size-4" />
                                    <span>{t.signatureLockBtn}</span>
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleEditSignature}
                                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-medium text-zinc-900 transition-colors cursor-pointer"
                                >
                                    <PencilSquareIcon className="size-4 text-zinc-600" />
                                    <span>{t.signatureEditBtn}</span>
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={handleClearSignature}
                                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-medium text-zinc-700 hover:text-zinc-950 transition-colors cursor-pointer"
                            >
                                <ArrowPathIcon className="size-4 text-zinc-500" />
                                <span>{t.clearSignature}</span>
                            </button>

                            <button
                                type="button"
                                onClick={handleOpenSignatureModal}
                                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-medium text-zinc-700 hover:text-zinc-950 transition-colors cursor-pointer"
                            >
                                <ArrowsPointingOutIcon className="size-4 text-zinc-500" />
                                <span>{t.signatureExpandBtn}</span>
                            </button>
                        </div>

                        <span className="text-xs text-zinc-600 flex items-center gap-1.5">
                            {hasSignature ? (
                                <>
                                    <CheckCircleIcon className="size-4 text-emerald-700 shrink-0" />
                                    <span className="text-zinc-900 font-medium">{t.signatureCapturedTip}</span>
                                </>
                            ) : (
                                <span>{t.signatureDrawTip}</span>
                            )}
                        </span>
                    </div>

                    <p className="text-xs text-zinc-600 leading-relaxed pt-1">
                        {t.signatureDisclaimer}
                    </p>
                </section>

                {/* Form Submission Bar */}
                <div className="pt-4 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-0.5 text-left">
                        <p className="text-xs text-zinc-700">
                            {t.formForPassenger}{' '}
                            <strong className="font-semibold text-zinc-950 tabular-nums">
                                {t.passenger} #{person}
                            </strong>
                        </p>
                        <p className="text-xs text-zinc-600">{t.instantNotice}</p>
                    </div>

                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto h-11 px-6 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
                    >
                        {isSubmitting ? (
                            <>
                                <Spinner size="sm" color="white" />
                                <span>{t.savingBtn}</span>
                            </>
                        ) : (
                            <>
                                <CheckBadgeIcon className="size-5 text-white" />
                                <span>{t.submitBtn}</span>
                            </>
                        )}
                    </Button>
                </div>
            </form>

            {/* Fullscreen Signature Modal */}
            {showSignatureModal && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={t.signatureModalTitle}
                    className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-zinc-950/50"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setShowSignatureModal(false);
                        }
                    }}
                >
                    <div className={MODAL_DIALOG_CLASS}>
                        <div className="flex items-start justify-between gap-4 pb-3 border-b border-zinc-200">
                            <div>
                                <h3 className="text-base sm:text-lg font-semibold text-zinc-950">
                                    {t.signatureModalTitle}
                                </h3>
                                <p className="text-xs text-zinc-600 mt-0.5">{t.signatureModalDesc}</p>
                            </div>
                            <button
                                type="button"
                                aria-label={t.signatureCancelBtn}
                                onClick={() => setShowSignatureModal(false)}
                                className="size-8 rounded-md border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-600 hover:text-zinc-950 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                            >
                                <XMarkIcon className="size-4" />
                            </button>
                        </div>

                        <div className="relative w-full h-64 sm:h-80 rounded-md border border-zinc-300 bg-white overflow-hidden">
                            <div className="pointer-events-none absolute bottom-6 left-8 right-8 border-b border-dashed border-zinc-300 flex items-center text-xs text-zinc-500 select-none z-0">
                                <span>{t.signatureLine}</span>
                            </div>

                            <SignatureCanvas
                                ref={modalSigCanvasRef}
                                penColor={SIGNATURE_INK_COLOR}
                                velocityFilterWeight={0.7}
                                minDistance={2}
                                minWidth={2}
                                maxWidth={4.2}
                                clearOnResize={false}
                                canvasProps={{
                                    className: 'w-full h-full cursor-crosshair block relative z-10',
                                    style: { touchAction: 'none' },
                                }}
                            />
                        </div>

                        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-1">
                            <button
                                type="button"
                                onClick={handleClearModalSignature}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-medium text-zinc-700 hover:text-zinc-950 transition-colors cursor-pointer"
                            >
                                <ArrowPathIcon className="size-4 text-zinc-500" />
                                <span>{t.clearSignature}</span>
                            </button>

                            <div className="w-full sm:w-auto flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowSignatureModal(false)}
                                    className="flex-1 sm:flex-none h-9 px-4 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-medium text-zinc-800 transition-colors cursor-pointer text-center"
                                >
                                    {t.signatureCancelBtn}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSaveModalSignature}
                                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                                >
                                    <CheckIcon className="size-4" />
                                    <span>{t.signatureConfirmBtn}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FormHuesped;
