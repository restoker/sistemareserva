'use client';

import { setNivelesHotelAction } from "@/server/actions/set-niveles-hotel-action";
import { setNivelHotelSchema } from "@/types/set-nivel-hotel-schema";
import { addToast, NumberInput } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import clsx from "clsx";
import { useAction } from "next-safe-action/hooks";
import { Controller, useForm } from "react-hook-form";
import z from "zod";

const FormLevelsHotel = () => {
    const { execute, status } = useAction(setNivelesHotelAction, {
        onSuccess: ({ data }) => {
            if (data?.ok) {
                addToast({
                    title: 'Éxito',
                    description: data.msg,
                    timeout: 2000,
                    shouldShowTimeoutProgress: true,
                    color: 'success',
                });
                window.location.href = '/dashboard/habitacion';
            } else {
                addToast({
                    title: 'Error',
                    description: data?.msg || 'Error al guardar los niveles',
                    timeout: 2000,
                    shouldShowTimeoutProgress: true,
                    color: 'danger',
                });
            }
        },
    });

    const { handleSubmit, control, formState: { errors } } = useForm<z.infer<typeof setNivelHotelSchema>>({
        resolver: zodResolver(setNivelHotelSchema),
        mode: "onChange",
        defaultValues: {
            nivel: 1,
        }
    });

    const onSubmit = (data: z.infer<typeof setNivelHotelSchema>) => {
        execute(data);
    };

    return (
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div>
                <Controller
                    name="nivel"
                    control={control}
                    render={({ field: { onChange, onBlur, value } }) => (
                        <NumberInput
                            disabled={status === 'executing'}
                            value={value}
                            onValueChange={(val) => onChange(isNaN(val) ? 0 : val)}
                            onBlur={onBlur}
                            isInvalid={!!errors.nivel}
                            errorMessage={errors.nivel?.message}
                            isRequired
                            label="Total de Pisos / Niveles"
                            placeholder="Ej. 3"
                            isClearable
                            isWheelDisabled
                            minValue={1}
                            maxValue={100}
                            variant="bordered"
                            classNames={{
                                inputWrapper: "bg-stone-950 border border-stone-800 hover:border-stone-700 rounded-lg text-stone-100",
                                input: "!text-white font-mono text-sm",
                                label: "text-xs text-stone-400 font-medium",
                                clearButton: "text-stone-400 hover:text-stone-200",
                                errorMessage: "text-xs text-rose-400",
                            }}
                        />
                    )}
                />
            </div>

            <button
                disabled={status === 'executing'}
                type="submit"
                className={clsx(
                    "w-full h-10 rounded-lg bg-stone-100 hover:bg-white text-stone-900 text-xs font-semibold shadow-xs transition-colors cursor-pointer flex items-center justify-center",
                    status === 'executing' && 'opacity-50 cursor-not-allowed'
                )}
            >
                {status === 'executing' ? 'Guardando...' : 'Guardar y Continuar'}
            </button>
        </form>
    );
};

export default FormLevelsHotel;
