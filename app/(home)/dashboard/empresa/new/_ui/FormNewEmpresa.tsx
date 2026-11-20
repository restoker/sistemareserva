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

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6">
            {/* Loading Overlay */}
            {loadingData && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
                    <div className="size-8 rounded-full border-2 border-zinc-600 border-t-zinc-200 animate-spin" />
                </div>
            )}

            {/* Back link & Page Title */}
            <div>
                <Link
                    href="/dashboard/empresa"
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors mb-3"
                >
                    <ChevronLeftIcon className="size-3.5" />
                    Volver a datos de empresa
                </Link>
                <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
                    {editMode ? 'Editar Datos de Empresa' : 'Registrar Nueva Empresa'}
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                    {editMode
                        ? 'Modifique la información tributaria, datos de contacto y credenciales de facturación electrónica.'
                        : 'Complete los datos fiscales y credenciales requeridas para emitir comprobantes de pago autorizados por SUNAT.'}
                </p>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* 1. Panel: Identificación y Marca */}
                <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 sm:p-6 space-y-5">
                    <div className="flex items-center gap-2 pb-3 border-b border-zinc-800/80">
                        <BuildingOffice2Icon className="size-4 text-zinc-400" />
                        <h2 className="text-sm font-semibold text-zinc-100">
                            Identificación y Marca
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Logo Upload Box */}
                        <div className="sm:col-span-2 flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-lg border border-zinc-800 bg-zinc-900/40">
                            <div className="size-20 rounded-lg border border-zinc-700/80 bg-zinc-900 flex items-center justify-center overflow-hidden flex-none">
                                {image ? (
                                    <img
                                        src={image}
                                        alt="Vista previa del logo"
                                        className="size-full object-contain p-1"
                                    />
                                ) : (
                                    <PhotoIcon className="size-8 text-zinc-600" />
                                )}
                            </div>

                            <div className="flex-1 space-y-1.5">
                                <span className="block text-xs font-medium text-zinc-200">
                                    Logo del establecimiento
                                </span>
                                <span className="block text-xs text-zinc-400">
                                    Aparece en comprobantes de pago, tickets y la cabecera del sistema. PNG, JPG o SVG hasta 1MB.
                                </span>

                                <div className="flex items-center gap-2 pt-1">
                                    <input
                                        ref={logoInputRef}
                                        id="logo-input"
                                        type="file"
                                        className="hidden"
                                        accept="image/png, image/jpeg, image/gif, image/webp, image/jpg, image/svg+xml"
                                        onChange={handleFileChange}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => logoInputRef.current?.click()}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 hover:text-white transition-colors cursor-pointer"
                                    >
                                        <PhotoIcon className="size-3.5 text-zinc-400" />
                                        <span>{image ? 'Cambiar imagen' : 'Seleccionar archivo'}</span>
                                    </button>

                                    {image && (
                                        <button
                                            type="button"
                                            onClick={handleRemoveLogo}
                                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-400 hover:text-rose-400 transition-colors cursor-pointer"
                                        >
                                            <TrashIcon className="size-3.5" />
                                            Remover
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Nombre Comercial */}
                        <div>
                            <label htmlFor="nombre" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Nombre comercial <span className="text-rose-400">*</span>
                            </label>
                            <input
                                {...form.register('nombre')}
                                id="nombre"
                                type="text"
                                placeholder="Ej. Hotel Sol del Oriente"
                                className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                            />
                            {form.formState.errors.nombre && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.nombre.message}
                                </p>
                            )}
                        </div>

                        {/* Rubro / Giro comercial */}
                        <div>
                            <label htmlFor="rubro" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Giro o rubro comercial
                            </label>
                            <input
                                {...form.register('rubro')}
                                id="rubro"
                                type="text"
                                placeholder="Ej. Hotelería y Hospedaje"
                                className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                            />
                            {form.formState.errors.rubro && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.rubro.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* 2. Panel: Datos Fiscales y Contacto (SUNAT) */}
                <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 sm:p-6 space-y-5">
                    <div className="flex items-center gap-2 pb-3 border-b border-zinc-800/80">
                        <DocumentTextIcon className="size-4 text-zinc-400" />
                        <h2 className="text-sm font-semibold text-zinc-100">
                            Datos Fiscales y Ubicación
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* RUC con búsqueda automática SUNAT */}
                        <div className="sm:col-span-2">
                            <label htmlFor="ruc" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                RUC (11 dígitos) <span className="text-rose-400">*</span>
                            </label>
                            <div className="flex items-stretch">
                                <input
                                    {...form.register('ruc')}
                                    id="ruc"
                                    type="text"
                                    maxLength={11}
                                    placeholder="20XXXXXXXXX"
                                    className="h-10 flex-1 rounded-l-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors tabular-nums"
                                />
                                <button
                                    type="button"
                                    onClick={handleSearchRuc}
                                    disabled={searchingRuc}
                                    className="h-10 inline-flex items-center gap-1.5 rounded-r-lg border border-l-0 border-zinc-700 bg-zinc-800 px-3.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 hover:text-white transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                                >
                                    {searchingRuc ? (
                                        <>
                                            <ArrowPathIcon className="size-3.5 animate-spin text-zinc-300" />
                                            <span>Consultando...</span>
                                        </>
                                    ) : (
                                        <>
                                            <MagnifyingGlassIcon className="size-3.5 text-zinc-400" />
                                            <span>Consultar SUNAT</span>
                                        </>
                                    )}
                                </button>
                            </div>
                            <span className="block mt-1 text-[11px] text-zinc-500">
                                Al presionar consultar se completarán automáticamente la razón social y dirección fiscal registradas.
                            </span>
                            {form.formState.errors.ruc && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.ruc.message}
                                </p>
                            )}
                        </div>

                        {/* Razón Social */}
                        <div className="sm:col-span-2">
                            <label htmlFor="razonSocial" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Razón social <span className="text-rose-400">*</span>
                            </label>
                            <input
                                {...form.register('razonSocial')}
                                id="razonSocial"
                                type="text"
                                placeholder="Denominación legal según SUNAT"
                                className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                            />
                            {form.formState.errors.razonSocial && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.razonSocial.message}
                                </p>
                            )}
                        </div>

                        {/* Dirección Fiscal */}
                        <div className="sm:col-span-2">
                            <label htmlFor="direccion" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Dirección fiscal <span className="text-rose-400">*</span>
                            </label>
                            <input
                                {...form.register('direccion')}
                                id="direccion"
                                type="text"
                                placeholder="Av. Principal Nro 123, Distrito"
                                className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                            />
                            {form.formState.errors.direccion && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.direccion.message}
                                </p>
                            )}
                        </div>

                        {/* Ciudad / Región */}
                        <div>
                            <label htmlFor="ciudad" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Ciudad / Región <span className="text-rose-400">*</span>
                            </label>
                            <input
                                {...form.register('ciudad')}
                                id="ciudad"
                                type="text"
                                placeholder="Ej. Tarapoto"
                                className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                            />
                            {form.formState.errors.ciudad && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.ciudad.message}
                                </p>
                            )}
                        </div>

                        {/* Teléfono */}
                        <div>
                            <label htmlFor="telefono" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Teléfono de contacto <span className="text-rose-400">*</span>
                            </label>
                            <input
                                {...form.register('telefono')}
                                id="telefono"
                                type="text"
                                placeholder="Ej. 942 555 123"
                                className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors tabular-nums"
                            />
                            {form.formState.errors.telefono && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.telefono.message}
                                </p>
                            )}
                        </div>

                        {/* Correo Electrónico */}
                        <div>
                            <label htmlFor="email" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Correo electrónico de facturación
                            </label>
                            <input
                                {...form.register('email')}
                                id="email"
                                type="email"
                                placeholder="facturacion@hoteldemo.com"
                                className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                            />
                            {form.formState.errors.email && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.email.message}
                                </p>
                            )}
                        </div>

                        {/* Tasa IGV */}
                        <div>
                            <label htmlFor="igv" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Tasa IGV aplicable (%) <span className="text-rose-400">*</span>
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
                                            placeholder="18"
                                            className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 pr-8 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors tabular-nums"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500 pointer-events-none">
                                            %
                                        </span>
                                    </div>
                                )}
                            />
                            {form.formState.errors.igv && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.igv.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* 3. Panel: Facturación Electrónica SUNAT */}
                <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 sm:p-6 space-y-5">
                    <div className="flex items-center gap-2 pb-3 border-b border-zinc-800/80">
                        <ShieldCheckIcon className="size-4 text-zinc-400" />
                        <div>
                            <h2 className="text-sm font-semibold text-zinc-100">
                                Facturación Electrónica SUNAT
                            </h2>
                            <span className="text-xs text-zinc-500">
                                Opcional: Complete estos datos para habilitar el envío automático de XML a SUNAT.
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Entorno de Producción */}
                        <div className="sm:col-span-2">
                            <label htmlFor="produccion" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Entorno de emisión
                            </label>
                            <div className="relative">
                                <select
                                    {...form.register('produccion')}
                                    id="produccion"
                                    className="h-10 w-full appearance-none rounded-lg border border-zinc-700 bg-zinc-900 px-3 pr-9 py-2 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors cursor-pointer"
                                >
                                    <option value="desarrollo">Desarrollo / Pruebas (Beta - Sin validez tributaria)</option>
                                    <option value="producción">Producción (Comprobantes oficiales autorizados por SUNAT)</option>
                                </select>
                                <ChevronDownIcon className="size-4 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                        </div>

                        {/* Usuario SOL */}
                        <div>
                            <label htmlFor="usuarioSol" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Usuario SOL secundario
                            </label>
                            <input
                                {...form.register('usuarioSol')}
                                id="usuarioSol"
                                type="text"
                                placeholder="MODDATOS"
                                className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                            />
                            {form.formState.errors.usuarioSol && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.usuarioSol.message}
                                </p>
                            )}
                        </div>

                        {/* Clave SOL */}
                        <div>
                            <label htmlFor="claveSol" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Clave SOL
                            </label>
                            <div className="relative">
                                <input
                                    {...form.register('claveSol')}
                                    id="claveSol"
                                    type={revealPassword ? 'text' : 'password'}
                                    placeholder="••••••••••••"
                                    className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 pr-10 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setRevealPassword(!revealPassword)}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                                    title={revealPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                                >
                                    {revealPassword ? (
                                        <EyeSlashIcon className="size-4" />
                                    ) : (
                                        <EyeIcon className="size-4" />
                                    )}
                                </button>
                            </div>
                            {form.formState.errors.claveSol && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.claveSol.message}
                                </p>
                            )}
                        </div>

                        {/* Certificado Digital .PEM */}
                        <div className="sm:col-span-2 p-4 rounded-lg border border-zinc-800 bg-zinc-900/40 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <KeyIcon className="size-4 text-zinc-400" />
                                    <span className="text-xs font-semibold text-zinc-200">
                                        Certificado Digital (.pem)
                                    </span>
                                </div>
                                {certFileName ? (
                                    <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
                                        <CheckIcon className="size-3.5" />
                                        Archivo .pem seleccionado
                                    </span>
                                ) : hasExistingCert ? (
                                    <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium bg-zinc-800 text-zinc-300 border border-zinc-700/60">
                                        <CheckIcon className="size-3.5 text-emerald-400" />
                                        Certificado activo en sistema
                                    </span>
                                ) : (
                                    <span className="text-[11px] text-zinc-500">
                                        Requerido para firma XML en API externa
                                    </span>
                                )}
                            </div>

                            <p className="text-xs text-zinc-400 leading-relaxed">
                                Suba el certificado digital con extensión <span className="text-zinc-200 font-medium">.pem</span>. Este archivo será enviado a la API externa para autorizar y firmar los comprobantes electrónicos.
                            </p>

                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                <input
                                    ref={certInputRef}
                                    id="cert-input"
                                    type="file"
                                    accept=".pem"
                                    className="hidden"
                                    onChange={handleCertFileChange}
                                />
                                <button
                                    type="button"
                                    onClick={() => certInputRef.current?.click()}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 hover:text-white transition-colors cursor-pointer"
                                >
                                    <ArrowUpTrayIcon className="size-3.5 text-zinc-400" />
                                    <span>
                                        {certFileName
                                            ? 'Cambiar archivo .pem'
                                            : hasExistingCert
                                                ? 'Subir nuevo archivo .pem'
                                                : 'Seleccionar archivo .pem'}
                                    </span>
                                </button>

                                {certFileName && (
                                    <div className="flex items-center gap-2 rounded-lg bg-zinc-800/80 border border-zinc-700/60 px-2.5 py-1 text-xs text-zinc-300">
                                        <span className="font-medium truncate max-w-xs">{certFileName}</span>
                                        <span className="text-zinc-500 text-[11px] tabular-nums">({certFileSize})</span>
                                        <button
                                            type="button"
                                            onClick={handleRemoveCert}
                                            className="text-zinc-400 hover:text-rose-400 transition-colors p-0.5 cursor-pointer ml-1"
                                            title="Remover archivo seleccionado"
                                        >
                                            <TrashIcon className="size-3.5" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Contraseña del Certificado Digital */}
                        <div className="sm:col-span-2">
                            <label htmlFor="passwordCertificadoDigital" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Contraseña del Certificado Digital
                            </label>
                            <div className="relative">
                                <input
                                    {...form.register('passwordCertificadoDigital')}
                                    id="passwordCertificadoDigital"
                                    type={revealPasswordCertificado ? 'text' : 'password'}
                                    placeholder="••••••••••••"
                                    className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 pr-10 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setRevealPasswordCertificado(!revealPasswordCertificado)}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                                    title={revealPasswordCertificado ? 'Ocultar contraseña' : 'Ver contraseña'}
                                >
                                    {revealPasswordCertificado ? (
                                        <EyeSlashIcon className="size-4" />
                                    ) : (
                                        <EyeIcon className="size-4" />
                                    )}
                                </button>
                            </div>
                            <span className="block mt-1 text-[11px] text-zinc-500">
                                Contraseña utilizada para firmar digitalmente los documentos electrónicos XML.
                            </span>
                            {form.formState.errors.passwordCertificadoDigital && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.passwordCertificadoDigital.message}
                                </p>
                            )}
                        </div>

                        {/* Ubicación Fiscal SUNAT (Domicilio en XML UBL 2.1) */}
                        <div className="sm:col-span-2 pt-3 border-t border-zinc-800/80">
                            <h3 className="text-xs font-semibold text-zinc-200">
                                Ubicación fiscal para comprobantes (Opcional)
                            </h3>
                            <p className="mt-0.5 text-xs text-zinc-400">
                                Datos territoriales incluidos en el domicilio fiscal del XML UBL 2.1 enviado a SUNAT.
                            </p>
                        </div>

                        {/* Ubigeo */}
                        <div>
                            <label htmlFor="ubigeo" className="block text-xs font-medium text-zinc-300 mb-1.5">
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
                                        className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors tabular-nums"
                                    />
                                )}
                            />
                            <p id="ubigeo-help" className="mt-1 text-xs text-zinc-400">
                                Código INEI de 6 dígitos numéricos.
                            </p>
                            {form.formState.errors.ubigeo && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.ubigeo.message}
                                </p>
                            )}
                        </div>

                        {/* Departamento */}
                        <div>
                            <label htmlFor="departamento" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Departamento
                            </label>
                            <input
                                {...form.register('departamento')}
                                id="departamento"
                                type="text"
                                autoComplete="address-level1"
                                aria-invalid={Boolean(form.formState.errors.departamento)}
                                placeholder="Ej. San Martín"
                                className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                            />
                            {form.formState.errors.departamento && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.departamento.message}
                                </p>
                            )}
                        </div>

                        {/* Provincia */}
                        <div>
                            <label htmlFor="provincia" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Provincia
                            </label>
                            <input
                                {...form.register('provincia')}
                                id="provincia"
                                type="text"
                                autoComplete="address-level2"
                                aria-invalid={Boolean(form.formState.errors.provincia)}
                                placeholder="Ej. San Martín"
                                className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                            />
                            {form.formState.errors.provincia && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.provincia.message}
                                </p>
                            )}
                        </div>

                        {/* Distrito */}
                        <div>
                            <label htmlFor="distrito" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Distrito
                            </label>
                            <input
                                {...form.register('distrito')}
                                id="distrito"
                                type="text"
                                autoComplete="address-level3"
                                aria-invalid={Boolean(form.formState.errors.distrito)}
                                placeholder="Ej. Tarapoto"
                                className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                            />
                            {form.formState.errors.distrito && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.distrito.message}
                                </p>
                            )}
                        </div>

                        {/* Credenciales API para Notas de Crédito */}
                        <div className="sm:col-span-2 pt-3 border-t border-zinc-800/80">
                            <span className="block text-xs font-semibold text-zinc-200">
                                Credenciales API para Notas de Crédito (Opcional)
                            </span>
                            <span className="block text-[11px] text-zinc-500 mt-0.5">
                                Proporcionadas por SUNAT en el menú de Servicios al Contribuyente para anulación y modificación de comprobantes.
                            </span>
                        </div>

                        {/* Client ID */}
                        <div>
                            <label htmlFor="clienteId" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Client ID
                            </label>
                            <input
                                {...form.register('clienteId')}
                                id="clienteId"
                                type="text"
                                placeholder="Ej. 08a3d12c-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                                className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                            />
                            {form.formState.errors.clienteId && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.clienteId.message}
                                </p>
                            )}
                        </div>

                        {/* Client Secret */}
                        <div>
                            <label htmlFor="clienteSecret" className="block text-xs font-medium text-zinc-300 mb-1.5">
                                Client Secret
                            </label>
                            <div className="relative">
                                <input
                                    {...form.register('clienteSecret')}
                                    id="clienteSecret"
                                    type={revealClienteSecret ? 'text' : 'password'}
                                    placeholder="••••••••••••"
                                    className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 pr-10 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setRevealClienteSecret(!revealClienteSecret)}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                                    title={revealClienteSecret ? 'Ocultar Client Secret' : 'Ver Client Secret'}
                                >
                                    {revealClienteSecret ? (
                                        <EyeSlashIcon className="size-4" />
                                    ) : (
                                        <EyeIcon className="size-4" />
                                    )}
                                </button>
                            </div>
                            {form.formState.errors.clienteSecret && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {form.formState.errors.clienteSecret.message}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* 4. Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={() => router.push('/dashboard/empresa')}
                        className="rounded-lg border border-zinc-700 bg-zinc-800/80 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-lg bg-zinc-100 px-5 py-2 text-sm font-semibold text-zinc-900 hover:bg-white transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
                    >
                        {isSubmitting && <ArrowPathIcon className="size-4 animate-spin text-zinc-900" />}
                        <span>{editMode ? 'Guardar cambios' : 'Registrar empresa'}</span>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default FormNewEmpresa;
