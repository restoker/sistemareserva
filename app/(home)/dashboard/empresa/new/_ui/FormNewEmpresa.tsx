'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { addToast } from '@heroui/react';
import { useAction } from 'next-safe-action/hooks';
import {
    ChevronLeftIcon,
    BuildingOffice2Icon,
    DocumentTextIcon,
    ShieldCheckIcon,
    MagnifyingGlassIcon,
    EyeIcon,
    EyeSlashIcon,
    PhotoIcon,
    ArrowPathIcon,
    ChevronDownIcon,
    TrashIcon,
    KeyIcon,
    ArrowUpTrayIcon,
    CheckIcon,
} from '@heroicons/react/24/outline';
import { crearEmpresaSchema } from '@/types/crear-empresa-schema';
import { crearEmpresaAction } from '@/server/actions/empresa/crear-empresa-action';
import { getEmpresaAction } from '@/server/actions/empresa/get-empresa-action';
import { getRucBusiness } from '@/server/actions/get-info-reservante';

const FormNewEmpresa = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const editMode = searchParams.get('id');

    const [revealPassword, setRevealPassword] = useState(false);
    const [revealPasswordCertificado, setRevealPasswordCertificado] = useState(false);
    const [revealClienteSecret, setRevealClienteSecret] = useState(false);
    const [image, setImage] = useState<string | null>(null);
    const [certFileName, setCertFileName] = useState<string | null>(null);
    const [certFileSize, setCertFileSize] = useState<string | null>(null);
    const [hasExistingCert, setHasExistingCert] = useState(false);
    const [loadingData, setLoadingData] = useState(false);
    const [searchingRuc, setSearchingRuc] = useState(false);

    const certInputRef = useRef<HTMLInputElement>(null);
    const logoInputRef = useRef<HTMLInputElement>(null);

    const form = useForm<z.input<typeof crearEmpresaSchema>>({
        resolver: zodResolver(crearEmpresaSchema),
        defaultValues: {
            nombre: '',
            ruc: '',
            razonSocial: '',
            direccion: '',
            telefono: '',
            igv: 18,
            ciudad: '',
            usuarioSol: '',
            claveSol: '',
            passwordCertificadoDigital: '',
            certificado: undefined,
            haveCert: false,
            clienteId: '',
            clienteSecret: '',
            ubigeo: '',
            departamento: '',
            provincia: '',
            distrito: '',
            produccion: 'desarrollo',
            color: '',
            rubro: 'Hotelería y Hospedaje',
            logo: undefined,
            email: '',
            isActive: true,
        },
    });

    const { execute, status } = useAction(crearEmpresaAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Éxito',
                        description: data.msg || 'Datos de la empresa guardados correctamente.',
                        color: 'success',
                    });
                    form.reset();
                    setImage(null);
                    router.push('/dashboard/empresa');
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg || 'No se pudo guardar la empresa.',
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'Ocurrió un error al procesar la solicitud.',
                color: 'danger',
            });
        },
    });

    const checkEmpresa = async () => {
        if (!editMode) return;
        setLoadingData(true);
        const { ok, data: empresa, msg } = await getEmpresaAction(editMode);
        setLoadingData(false);

        if (!ok || !empresa) {
            addToast({
                title: 'Error',
                description: msg || 'No se encontró la empresa solicitada.',
                color: 'danger',
            });
            router.push('/dashboard/empresa');
            return;
        }

        form.setValue('id', editMode);
        form.setValue('nombre', empresa.nombre || '');
        form.setValue('ciudad', empresa.ciudad || '');
        form.setValue('ruc', empresa.ruc || '');
        form.setValue('razonSocial', empresa.razonSocial || '');
        form.setValue('direccion', empresa.direccion || '');
        form.setValue('telefono', empresa.telefono || '');
        form.setValue('igv', typeof empresa.igv === 'number' ? empresa.igv : 18);
        form.setValue('usuarioSol', empresa.usuarioSol || '');
        form.setValue('claveSol', empresa.claveSol || '');
        form.setValue('produccion', empresa.produccion ? 'producción' : 'desarrollo');
        form.setValue('passwordCertificadoDigital', empresa.passwordCertificadoDigital || '');
        form.setValue('clienteId', empresa.clienteId || '');
        form.setValue('clienteSecret', empresa.clienteSecret || '');
        form.setValue('ubigeo', empresa.ubigeo || '');
        form.setValue('departamento', empresa.departamento || '');
        form.setValue('provincia', empresa.provincia || '');
        form.setValue('distrito', empresa.distrito || '');
        form.setValue('email', empresa.email || '');
        form.setValue('rubro', empresa.rubro || 'Hotelería y Hospedaje');
        if (empresa.haveCert) {
            setHasExistingCert(true);
            form.setValue('haveCert', true);
        }
        if (empresa.logo) {
            setImage(empresa.logo);
        }
    };

    useEffect(() => {
        if (editMode) {
            checkEmpresa();
        }
    }, [editMode]);

    const handleSearchRuc = async () => {
        const rucValue = form.watch('ruc')?.trim();
        if (!rucValue || rucValue.length !== 11) {
            addToast({
                title: 'Validación de RUC',
                description: 'Ingrese los 11 dígitos numéricos del RUC antes de consultar.',
                color: 'warning',
            });
            return;
        }

        setSearchingRuc(true);
        try {
            const response = await getRucBusiness(rucValue);
            setSearchingRuc(false);

            if (response && response.ok && response.data) {
                if (response.data.name) {
                    form.setValue('razonSocial', response.data.name);
                    if (!form.getValues('nombre')) {
                        form.setValue('nombre', response.data.name);
                    }
                }
                if (response.data.address) {
                    form.setValue('direccion', response.data.address);
                }
                addToast({
                    title: 'Consulta SUNAT exitosa',
                    description: 'Razón social y dirección fiscal cargadas automáticamente.',
                    color: 'success',
                });
            } else {
                addToast({
                    title: 'No encontrado',
                    description: response?.msg || 'No se obtuvo información tributaria para este RUC.',
                    color: 'danger',
                });
            }
        } catch {
            setSearchingRuc(false);
            addToast({
                title: 'Error de conexión',
                description: 'No se pudo conectar con el servicio de consulta SUNAT.',
                color: 'danger',
            });
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const fileList = e.target.files;
        const file = fileList?.[0];
        if (!file) return;

        if (file.size > 1024 * 1024) {
            addToast({
                title: 'Archivo demasiado grande',
                description: 'El logo no debe superar 1MB.',
                color: 'warning',
            });
            if (logoInputRef.current) logoInputRef.current.value = '';
            form.setValue('logo', undefined);
            return;
        }

        form.setValue('logo', fileList);

        const reader = new FileReader();
        reader.onload = (event) => {
            const result = event.target?.result;
            if (result) {
                setImage(result.toString());
            }
        };
        reader.readAsDataURL(file);
    };

    const handleRemoveLogo = () => {
        setImage(null);
        form.setValue('logo', undefined);
        if (logoInputRef.current) {
            logoInputRef.current.value = '';
        }
    };

    const handleCertFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.name.toLowerCase().endsWith('.pem')) {
            addToast({
                title: 'Formato no compatible',
                description: 'El certificado debe ser un archivo con extensión .pem',
                color: 'warning',
            });
            if (certInputRef.current) certInputRef.current.value = '';
            form.setValue('certificado', undefined);
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            addToast({
                title: 'Archivo demasiado grande',
                description: 'El certificado no debe superar los 2MB.',
                color: 'warning',
            });
            if (certInputRef.current) certInputRef.current.value = '';
            form.setValue('certificado', undefined);
            return;
        }

        setCertFileName(file.name);
        setCertFileSize(`${(file.size / 1024).toFixed(1)} KB`);
        form.setValue('certificado', file);
        form.setValue('haveCert', true);
    };

    const handleRemoveCert = () => {
        setCertFileName(null);
        setCertFileSize(null);
        form.setValue('certificado', undefined);
        if (certInputRef.current) {
            certInputRef.current.value = '';
        }
    };

    const onSubmit = (data: z.input<typeof crearEmpresaSchema>) => {
        execute(data);
    };

    const isSubmitting = status === 'executing' || form.formState.isSubmitting;
    const inputClass = (hasError?: boolean) =>
        `h-10 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:outline-none focus:ring-1 transition-colors ${
            hasError
                ? 'border-rose-500 focus:border-rose-600 focus:ring-rose-600'
                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
        }`;

    return (
        <div className="light-form w-full max-w-4xl mx-auto space-y-6 pb-8">
            {/* Loading Overlay */}
            {loadingData && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/75">
                    <div className="size-8 rounded-full border-2 border-zinc-300 border-t-zinc-900 animate-spin" />
                </div>
            )}

            {/* Back link & Page Title */}
            <header className="pb-5 border-b border-zinc-200">
                <Link
                    href="/dashboard/empresa"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors mb-3"
                >
                    <ChevronLeftIcon className="size-3.5" aria-hidden="true" />
                    Volver a datos de empresa
                </Link>
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                    {editMode ? 'Editar datos de empresa' : 'Registrar nueva empresa'}
                </h1>
                <p className="mt-1 text-sm text-zinc-600">
                    {editMode
                        ? 'Actualiza la información tributaria, domicilio fiscal y credenciales de facturación electrónica.'
                        : 'Completa los datos fiscales y credenciales requeridas para emitir comprobantes autorizados por SUNAT.'}
                </p>
            </header>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* 1. Panel: Identificación y Marca */}
                <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 space-y-5">
                    <div className="flex items-center gap-2 pb-3 border-b border-zinc-200">
                        <BuildingOffice2Icon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                        <h2 className="text-base font-semibold text-zinc-950">
                            Identificación y marca
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {/* Logo Upload Box */}
                        <div className="sm:col-span-2 flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-lg border border-zinc-200 bg-zinc-50/70">
                            <div className="size-20 rounded-md border border-zinc-200 bg-white flex items-center justify-center overflow-hidden flex-none">
                                {image ? (
                                    <img
                                        src={image}
                                        alt="Vista previa del logo"
                                        className="size-full object-contain p-1.5"
                                    />
                                ) : (
                                    <PhotoIcon className="size-7 text-zinc-400" aria-hidden="true" />
                                )}
                            </div>

                            <div className="flex-1 space-y-1.5">
                                <span className="block text-sm font-medium text-zinc-950">
                                    Logo del establecimiento
                                </span>
                                <span id="logo-help" className="block text-xs text-zinc-600">
                                    Aparece en comprobantes, tickets y cabecera del sistema. PNG, JPG o SVG hasta 1 MB.
                                </span>

                                <div className="flex flex-wrap items-center gap-2 pt-1.5">
                                    <input
                                        ref={logoInputRef}
                                        id="logo-input"
                                        type="file"
                                        className="hidden"
                                        aria-describedby="logo-help"
                                        accept="image/png, image/jpeg, image/gif, image/webp, image/jpg, image/svg+xml"
                                        onChange={handleFileChange}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => logoInputRef.current?.click()}
                                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-900 hover:bg-zinc-50 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                    >
                                        <PhotoIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                        <span>{image ? 'Cambiar imagen' : 'Seleccionar archivo'}</span>
                                    </button>

                                    {image && (
                                        <button
                                            type="button"
                                            onClick={handleRemoveLogo}
                                            className="inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-medium text-zinc-600 hover:text-rose-700 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                        >
                                            <TrashIcon className="size-3.5" aria-hidden="true" />
                                            Quitar
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Nombre Comercial */}
                        <div>
                            <label htmlFor="nombre" className="block text-sm font-medium text-zinc-800 mb-2">
                                Nombre comercial <span className="text-rose-700">*</span>
                            </label>
                            <input
                                {...form.register('nombre')}
                                id="nombre"
                                type="text"
                                aria-invalid={Boolean(form.formState.errors.nombre)}
                                placeholder="Ej. Hotel Sol del Oriente"
                                className={inputClass(Boolean(form.formState.errors.nombre))}
                            />
                            {form.formState.errors.nombre && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.nombre.message}
                                </p>
                            )}
                        </div>

                        {/* Rubro / Giro comercial */}
                        <div>
                            <label htmlFor="rubro" className="block text-sm font-medium text-zinc-800 mb-2">
                                Giro o rubro comercial
                            </label>
                            <input
                                {...form.register('rubro')}
                                id="rubro"
                                type="text"
                                aria-invalid={Boolean(form.formState.errors.rubro)}
                                placeholder="Ej. Hotelería y Hospedaje"
                                className={inputClass(Boolean(form.formState.errors.rubro))}
                            />
                            {form.formState.errors.rubro && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.rubro.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* 2. Panel: Datos Fiscales y Contacto (SUNAT) */}
                <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 space-y-5">
                    <div className="flex items-center gap-2 pb-3 border-b border-zinc-200">
                        <DocumentTextIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                        <h2 className="text-base font-semibold text-zinc-950">
                            Datos fiscales y ubicación
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {/* RUC con búsqueda automática SUNAT */}
                        <div className="sm:col-span-2">
                            <label htmlFor="ruc" className="block text-sm font-medium text-zinc-800 mb-2">
                                RUC (11 dígitos) <span className="text-rose-700">*</span>
                            </label>
                            <div className="flex items-stretch">
                                <input
                                    {...form.register('ruc')}
                                    id="ruc"
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={11}
                                    aria-describedby="ruc-help"
                                    aria-invalid={Boolean(form.formState.errors.ruc)}
                                    placeholder="20XXXXXXXXX"
                                    className={`h-10 flex-1 rounded-l-md border bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:z-10 transition-colors tabular-nums ${
                                        form.formState.errors.ruc
                                            ? 'border-rose-500 focus:border-rose-600 focus:ring-rose-600'
                                            : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                    }`}
                                />
                                <button
                                    type="button"
                                    onClick={handleSearchRuc}
                                    disabled={searchingRuc}
                                    className="h-10 inline-flex items-center gap-1.5 rounded-r-md border border-l-0 border-zinc-300 bg-zinc-50 px-3.5 text-xs font-medium text-zinc-900 hover:bg-zinc-100 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                                >
                                    {searchingRuc ? (
                                        <>
                                            <ArrowPathIcon className="size-3.5 animate-spin text-zinc-700" aria-hidden="true" />
                                            <span>Consultando...</span>
                                        </>
                                    ) : (
                                        <>
                                            <MagnifyingGlassIcon className="size-3.5 text-zinc-600" aria-hidden="true" />
                                            <span>Consultar SUNAT</span>
                                        </>
                                    )}
                                </button>
                            </div>
                            <p id="ruc-help" className="mt-1.5 text-xs text-zinc-600">
                                Completa automáticamente la razón social y dirección fiscal registradas en SUNAT.
                            </p>
                            {form.formState.errors.ruc && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.ruc.message}
                                </p>
                            )}
                        </div>

                        {/* Razón Social */}
                        <div className="sm:col-span-2">
                            <label htmlFor="razonSocial" className="block text-sm font-medium text-zinc-800 mb-2">
                                Razón social <span className="text-rose-700">*</span>
                            </label>
                            <input
                                {...form.register('razonSocial')}
                                id="razonSocial"
                                type="text"
                                aria-invalid={Boolean(form.formState.errors.razonSocial)}
                                placeholder="Denominación legal según SUNAT"
                                className={inputClass(Boolean(form.formState.errors.razonSocial))}
                            />
                            {form.formState.errors.razonSocial && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.razonSocial.message}
                                </p>
                            )}
                        </div>

                        {/* Dirección Fiscal */}
                        <div className="sm:col-span-2">
                            <label htmlFor="direccion" className="block text-sm font-medium text-zinc-800 mb-2">
                                Dirección fiscal <span className="text-rose-700">*</span>
                            </label>
                            <input
                                {...form.register('direccion')}
                                id="direccion"
                                type="text"
                                aria-invalid={Boolean(form.formState.errors.direccion)}
                                placeholder="Av. Principal Nro 123, Distrito"
                                className={inputClass(Boolean(form.formState.errors.direccion))}
                            />
                            {form.formState.errors.direccion && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.direccion.message}
                                </p>
                            )}
                        </div>

                        {/* Ciudad / Región */}
                        <div>
                            <label htmlFor="ciudad" className="block text-sm font-medium text-zinc-800 mb-2">
                                Ciudad / Región <span className="text-rose-700">*</span>
                            </label>
                            <input
                                {...form.register('ciudad')}
                                id="ciudad"
                                type="text"
                                aria-invalid={Boolean(form.formState.errors.ciudad)}
                                placeholder="Ej. Tarapoto"
                                className={inputClass(Boolean(form.formState.errors.ciudad))}
                            />
                            {form.formState.errors.ciudad && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.ciudad.message}
                                </p>
                            )}
                        </div>

                        {/* Teléfono */}
                        <div>
                            <label htmlFor="telefono" className="block text-sm font-medium text-zinc-800 mb-2">
                                Teléfono de contacto <span className="text-rose-700">*</span>
                            </label>
                            <input
                                {...form.register('telefono')}
                                id="telefono"
                                type="text"
                                aria-invalid={Boolean(form.formState.errors.telefono)}
                                placeholder="Ej. 942 555 123"
                                className={`${inputClass(Boolean(form.formState.errors.telefono))} tabular-nums`}
                            />
                            {form.formState.errors.telefono && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.telefono.message}
                                </p>
                            )}
                        </div>

                        {/* Correo Electrónico */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-zinc-800 mb-2">
                                Correo electrónico de facturación
                            </label>
                            <input
                                {...form.register('email')}
                                id="email"
                                type="email"
                                aria-invalid={Boolean(form.formState.errors.email)}
                                placeholder="facturacion@hoteldemo.com"
                                className={inputClass(Boolean(form.formState.errors.email))}
                            />
                            {form.formState.errors.email && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.email.message}
                                </p>
                            )}
                        </div>

                        {/* Tasa IGV */}
                        <div>
                            <label htmlFor="igv" className="block text-sm font-medium text-zinc-800 mb-2">
                                Tasa IGV aplicable (%) <span className="text-rose-700">*</span>
                            </label>
                            <Controller
                                control={form.control}
                                name="igv"
                                render={({ field: { value, onChange } }) => (
                                    <div className="relative">
                                        <input
                                            value={value}
                                            onChange={(e) => onChange(Number(e.target.value))}
                                            id="igv"
                                            type="number"
                                            step="0.1"
                                            min={0}
                                            aria-invalid={Boolean(form.formState.errors.igv)}
                                            placeholder="18"
                                            className={`${inputClass(Boolean(form.formState.errors.igv))} pr-8 tabular-nums`}
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-600 pointer-events-none">
                                            %
                                        </span>
                                    </div>
                                )}
                            />
                            {form.formState.errors.igv && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.igv.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* 3. Panel: Facturación Electrónica SUNAT */}
                <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 space-y-5">
                    <div className="flex items-start gap-2.5 pb-3 border-b border-zinc-200">
                        <ShieldCheckIcon className="size-4 text-zinc-500 shrink-0 mt-1" aria-hidden="true" />
                        <div>
                            <h2 className="text-base font-semibold text-zinc-950">
                                Facturación electrónica SUNAT
                            </h2>
                            <p className="mt-0.5 text-xs text-zinc-600">
                                Opcional: completa estos datos para habilitar el envío automático de comprobantes XML a SUNAT.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {/* Entorno de Producción */}
                        <div className="sm:col-span-2">
                            <label htmlFor="produccion" className="block text-sm font-medium text-zinc-800 mb-2">
                                Entorno de emisión
                            </label>
                            <div className="relative">
                                <select
                                    {...form.register('produccion')}
                                    id="produccion"
                                    className="h-10 w-full appearance-none rounded-md border border-zinc-300 bg-white px-3 pr-9 text-sm text-zinc-950 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 transition-colors cursor-pointer"
                                >
                                    <option value="desarrollo">Desarrollo / Pruebas (Beta - Sin validez tributaria)</option>
                                    <option value="producción">Producción (Comprobantes oficiales autorizados por SUNAT)</option>
                                </select>
                                <ChevronDownIcon className="size-4 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                            </div>
                        </div>

                        {/* Usuario SOL */}
                        <div>
                            <label htmlFor="usuarioSol" className="block text-sm font-medium text-zinc-800 mb-2">
                                Usuario SOL secundario
                            </label>
                            <input
                                {...form.register('usuarioSol')}
                                id="usuarioSol"
                                type="text"
                                aria-invalid={Boolean(form.formState.errors.usuarioSol)}
                                placeholder="MODDATOS"
                                className={inputClass(Boolean(form.formState.errors.usuarioSol))}
                            />
                            {form.formState.errors.usuarioSol && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.usuarioSol.message}
                                </p>
                            )}
                        </div>

                        {/* Clave SOL */}
                        <div>
                            <label htmlFor="claveSol" className="block text-sm font-medium text-zinc-800 mb-2">
                                Clave SOL
                            </label>
                            <div className="relative">
                                <input
                                    {...form.register('claveSol')}
                                    id="claveSol"
                                    type={revealPassword ? 'text' : 'password'}
                                    aria-invalid={Boolean(form.formState.errors.claveSol)}
                                    placeholder="••••••••••••"
                                    className={`${inputClass(Boolean(form.formState.errors.claveSol))} pr-10`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setRevealPassword(!revealPassword)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded text-zinc-500 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                    title={revealPassword ? 'Ocultar Clave SOL' : 'Mostrar Clave SOL'}
                                    aria-label={revealPassword ? 'Ocultar Clave SOL' : 'Mostrar Clave SOL'}
                                >
                                    {revealPassword ? (
                                        <EyeSlashIcon className="size-4" aria-hidden="true" />
                                    ) : (
                                        <EyeIcon className="size-4" aria-hidden="true" />
                                    )}
                                </button>
                            </div>
                            {form.formState.errors.claveSol && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.claveSol.message}
                                </p>
                            )}
                        </div>

                        {/* Certificado Digital .PEM */}
                        <div className="sm:col-span-2 p-4 rounded-lg border border-zinc-200 bg-zinc-50/70 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <KeyIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                                    <span className="text-sm font-medium text-zinc-950">
                                        Certificado digital (.pem)
                                    </span>
                                </div>
                                {certFileName ? (
                                    <span className="inline-flex flex-none whitespace-nowrap items-center gap-1 rounded px-2 py-0.5 text-xs font-medium bg-emerald-50 text-emerald-950 border border-emerald-200">
                                        <CheckIcon className="size-3.5 text-emerald-700" aria-hidden="true" />
                                        Archivo .pem seleccionado
                                    </span>
                                ) : hasExistingCert ? (
                                    <span className="inline-flex flex-none whitespace-nowrap items-center gap-1 rounded px-2 py-0.5 text-xs font-medium bg-white text-zinc-800 border border-zinc-200">
                                        <CheckIcon className="size-3.5 text-emerald-700" aria-hidden="true" />
                                        Certificado activo en sistema
                                    </span>
                                ) : (
                                    <span className="text-xs text-zinc-600">
                                        Requerido para firma XML
                                    </span>
                                )}
                            </div>

                            <p id="cert-help" className="text-xs text-zinc-600 leading-relaxed">
                                Sube el certificado digital con extensión <span className="text-zinc-950 font-medium">.pem</span> (máximo 2 MB) para autorizar y firmar los comprobantes electrónicos.
                            </p>

                            <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                                <input
                                    ref={certInputRef}
                                    id="cert-input"
                                    type="file"
                                    accept=".pem"
                                    aria-describedby="cert-help"
                                    className="hidden"
                                    onChange={handleCertFileChange}
                                />
                                <button
                                    type="button"
                                    onClick={() => certInputRef.current?.click()}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-900 hover:bg-zinc-50 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                >
                                    <ArrowUpTrayIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                    <span>
                                        {certFileName
                                            ? 'Cambiar archivo .pem'
                                            : hasExistingCert
                                                ? 'Subir nuevo archivo .pem'
                                                : 'Seleccionar archivo .pem'}
                                    </span>
                                </button>

                                {certFileName && (
                                    <div className="inline-flex h-8 items-center gap-2 rounded-md bg-white border border-zinc-200 px-2.5 text-xs text-zinc-800">
                                        <span className="font-medium truncate max-w-xs">{certFileName}</span>
                                        <span className="text-zinc-600 tabular-nums">({certFileSize})</span>
                                        <button
                                            type="button"
                                            onClick={handleRemoveCert}
                                            className="text-zinc-500 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors p-0.5 cursor-pointer"
                                            title="Quitar archivo seleccionado"
                                            aria-label="Quitar archivo seleccionado"
                                        >
                                            <TrashIcon className="size-3.5" aria-hidden="true" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Contraseña del Certificado Digital */}
                        <div className="sm:col-span-2">
                            <label htmlFor="passwordCertificadoDigital" className="block text-sm font-medium text-zinc-800 mb-2">
                                Contraseña del certificado digital
                            </label>
                            <div className="relative">
                                <input
                                    {...form.register('passwordCertificadoDigital')}
                                    id="passwordCertificadoDigital"
                                    type={revealPasswordCertificado ? 'text' : 'password'}
                                    aria-describedby="cert-pass-help"
                                    aria-invalid={Boolean(form.formState.errors.passwordCertificadoDigital)}
                                    placeholder="••••••••••••"
                                    className={`${inputClass(Boolean(form.formState.errors.passwordCertificadoDigital))} pr-10`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setRevealPasswordCertificado(!revealPasswordCertificado)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded text-zinc-500 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                    title={revealPasswordCertificado ? 'Ocultar contraseña del certificado' : 'Mostrar contraseña del certificado'}
                                    aria-label={revealPasswordCertificado ? 'Ocultar contraseña del certificado' : 'Mostrar contraseña del certificado'}
                                >
                                    {revealPasswordCertificado ? (
                                        <EyeSlashIcon className="size-4" aria-hidden="true" />
                                    ) : (
                                        <EyeIcon className="size-4" aria-hidden="true" />
                                    )}
                                </button>
                            </div>
                            <p id="cert-pass-help" className="mt-1.5 text-xs text-zinc-600">
                                Contraseña utilizada para firmar digitalmente los documentos electrónicos XML.
                            </p>
                            {form.formState.errors.passwordCertificadoDigital && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.passwordCertificadoDigital.message}
                                </p>
                            )}
                        </div>

                        {/* Ubicación Fiscal SUNAT (Domicilio en XML UBL 2.1) */}
                        <div className="sm:col-span-2 pt-4 border-t border-zinc-200">
                            <h3 className="text-sm font-semibold text-zinc-950">
                                Ubicación fiscal para comprobantes (Opcional)
                            </h3>
                            <p className="mt-0.5 text-xs text-zinc-600">
                                Datos territoriales incluidos en el domicilio fiscal del XML UBL 2.1 enviado a SUNAT.
                            </p>
                        </div>

                        {/* Ubigeo */}
                        <div>
                            <label htmlFor="ubigeo" className="block text-sm font-medium text-zinc-800 mb-2">
                                Ubigeo
                            </label>
                            <Controller
                                control={form.control}
                                name="ubigeo"
                                render={({ field: { value, onChange, onBlur, ref } }) => (
                                    <input
                                        ref={ref}
                                        id="ubigeo"
                                        type="text"
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        maxLength={6}
                                        autoComplete="off"
                                        value={value ?? ''}
                                        onBlur={onBlur}
                                        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        aria-describedby="ubigeo-help"
                                        aria-invalid={Boolean(form.formState.errors.ubigeo)}
                                        placeholder="Ej. 220901"
                                        className={`${inputClass(Boolean(form.formState.errors.ubigeo))} tabular-nums`}
                                    />
                                )}
                            />
                            <p id="ubigeo-help" className="mt-1.5 text-xs text-zinc-600">
                                Código INEI de 6 dígitos numéricos.
                            </p>
                            {form.formState.errors.ubigeo && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.ubigeo.message}
                                </p>
                            )}
                        </div>

                        {/* Departamento */}
                        <div>
                            <label htmlFor="departamento" className="block text-sm font-medium text-zinc-800 mb-2">
                                Departamento
                            </label>
                            <input
                                {...form.register('departamento')}
                                id="departamento"
                                type="text"
                                autoComplete="address-level1"
                                aria-invalid={Boolean(form.formState.errors.departamento)}
                                placeholder="Ej. San Martín"
                                className={inputClass(Boolean(form.formState.errors.departamento))}
                            />
                            {form.formState.errors.departamento && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.departamento.message}
                                </p>
                            )}
                        </div>

                        {/* Provincia */}
                        <div>
                            <label htmlFor="provincia" className="block text-sm font-medium text-zinc-800 mb-2">
                                Provincia
                            </label>
                            <input
                                {...form.register('provincia')}
                                id="provincia"
                                type="text"
                                autoComplete="address-level2"
                                aria-invalid={Boolean(form.formState.errors.provincia)}
                                placeholder="Ej. San Martín"
                                className={inputClass(Boolean(form.formState.errors.provincia))}
                            />
                            {form.formState.errors.provincia && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.provincia.message}
                                </p>
                            )}
                        </div>

                        {/* Distrito */}
                        <div>
                            <label htmlFor="distrito" className="block text-sm font-medium text-zinc-800 mb-2">
                                Distrito
                            </label>
                            <input
                                {...form.register('distrito')}
                                id="distrito"
                                type="text"
                                autoComplete="address-level3"
                                aria-invalid={Boolean(form.formState.errors.distrito)}
                                placeholder="Ej. Tarapoto"
                                className={inputClass(Boolean(form.formState.errors.distrito))}
                            />
                            {form.formState.errors.distrito && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.distrito.message}
                                </p>
                            )}
                        </div>

                        {/* Credenciales API para Notas de Crédito */}
                        <div className="sm:col-span-2 pt-4 border-t border-zinc-200">
                            <h3 className="text-sm font-semibold text-zinc-950">
                                Credenciales API para notas de crédito (Opcional)
                            </h3>
                            <p className="mt-0.5 text-xs text-zinc-600">
                                Proporcionadas por SUNAT en Servicios al Contribuyente para anulación y modificación de comprobantes.
                            </p>
                        </div>

                        {/* Client ID */}
                        <div>
                            <label htmlFor="clienteId" className="block text-sm font-medium text-zinc-800 mb-2">
                                Client ID
                            </label>
                            <input
                                {...form.register('clienteId')}
                                id="clienteId"
                                type="text"
                                aria-invalid={Boolean(form.formState.errors.clienteId)}
                                placeholder="Ej. 08a3d12c-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                                className={inputClass(Boolean(form.formState.errors.clienteId))}
                            />
                            {form.formState.errors.clienteId && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.clienteId.message}
                                </p>
                            )}
                        </div>

                        {/* Client Secret */}
                        <div>
                            <label htmlFor="clienteSecret" className="block text-sm font-medium text-zinc-800 mb-2">
                                Client Secret
                            </label>
                            <div className="relative">
                                <input
                                    {...form.register('clienteSecret')}
                                    id="clienteSecret"
                                    type={revealClienteSecret ? 'text' : 'password'}
                                    aria-invalid={Boolean(form.formState.errors.clienteSecret)}
                                    placeholder="••••••••••••"
                                    className={`${inputClass(Boolean(form.formState.errors.clienteSecret))} pr-10`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setRevealClienteSecret(!revealClienteSecret)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded text-zinc-500 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                    title={revealClienteSecret ? 'Ocultar Client Secret' : 'Mostrar Client Secret'}
                                    aria-label={revealClienteSecret ? 'Ocultar Client Secret' : 'Mostrar Client Secret'}
                                >
                                    {revealClienteSecret ? (
                                        <EyeSlashIcon className="size-4" aria-hidden="true" />
                                    ) : (
                                        <EyeIcon className="size-4" aria-hidden="true" />
                                    )}
                                </button>
                            </div>
                            {form.formState.errors.clienteSecret && (
                                <p className="mt-1.5 text-xs text-rose-700">
                                    {form.formState.errors.clienteSecret.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* 4. Action Buttons */}
                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
                    <button
                        type="button"
                        onClick={() => router.push('/dashboard/empresa')}
                        className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-zinc-900 px-5 text-sm font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-60"
                    >
                        {isSubmitting && <ArrowPathIcon className="size-4 animate-spin text-white" aria-hidden="true" />}
                        <span>{editMode ? 'Guardar cambios' : 'Registrar empresa'}</span>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default FormNewEmpresa;
