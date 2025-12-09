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
            if (data.ok) {
                addToast({
                    title: data.msg,
                    description: data.msg,
                    timeout: 2000,
                    shouldShowTimeoutProgress: true,
                    variant: 'bordered',
                    color: 'success',
                })

                window.location.href = '/dashboard/';
            } else {
                addToast({
                    title: data.msg,
                    description: data.msg,
                    timeout: 2000,
                    shouldShowTimeoutProgress: true,
                    variant: 'bordered',
                    color: 'danger',
                })
            }
        },
    })

    const { handleSubmit, control, formState: { errors } } = useForm<z.infer<typeof setNivelHotelSchema>>({
        resolver: zodResolver(setNivelHotelSchema),
        mode: "onChange",
        defaultValues: {
            nivel: 1,
        }
    });

    const onSubmit = (data: z.infer<typeof setNivelHotelSchema>) => {
        // console.log(data);
        execute(data)
    };

    return (
        <>
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
                <div>
                    <div className="col-span-2">
                        <Controller
                            name="nivel"
                            control={control}
                            render={({ field: { onChange, onBlur, value, ...rest } }) => (
                                <>
                                    <NumberInput
                                        {...rest}
                                        disabled={status === 'executing'}
                                        value={value}
                                        onChange={(e: any) => onChange(Number(e)) ?? 0}
                                        onBlur={onBlur}
                                        errorMessage={errors.nivel?.message}
                                        isRequired
                                        className=""
                                        label="Nivel"
                                        placeholder="Ingrese el nivel"
                                        isClearable
                                        isWheelDisabled
                                        minValue={1}
                                        variant="bordered"
                                        itemType="number"
                                        classNames={{
                                            input: "max-w-xs !text-white",
                                            clearButton: "dark:text-red-400",
                                            errorMessage: "dark:text-red-400",
                                        }}
                                    />
                                    {/* <p className="text-red-500">{errors.nivel?.message}</p> */}
                                </>
                            )}
                        />
                    </div>
                </div>


                <div>
                    <button
                        disabled={status === 'executing'}
                        type="submit"
                        className={clsx(
                            "flex w-full justify-center rounded-md bg-lime-500 px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-lime-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500",
                            status === 'executing' && 'opacity-50 cursor-not-allowed'
                        )}
                    >
                        Guardar
                    </button>
                </div>
            </form>
        </>
    )
}

export default FormLevelsHotel