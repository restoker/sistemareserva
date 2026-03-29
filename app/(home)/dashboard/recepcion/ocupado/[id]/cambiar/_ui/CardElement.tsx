import { useState } from 'react'
import { Habitacion } from '@/interfaces';
import formatPrice from '@/lib/format-price';
import { addToast } from '@heroui/react';
import { useAction } from 'next-safe-action/hooks';
import { cambiarHabitacionAction } from '@/server/actions/hospedaje/cambiar-habitacion-action';
import { useRouter } from 'next/navigation';

const CardElement = ({ room, estadiaId, currentRoomId }: { room: Habitacion, estadiaId: string, currentRoomId: string }) => {
    const [isFocused, setIsFocused] = useState(false);
    const router = useRouter();

    const handleFocus = () => {
        setIsFocused(true);
    };

    const handleBlur = () => {
        setIsFocused(false);
    };

    const { status, execute } = useAction(cambiarHabitacionAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: data.msg,
                        description: 'Habitación cambiada exitosamente',
                        color: 'success'
                    })
                    router.push('/dashboard/recepcion');
                    // window.location.reload();
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger'
                    })
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'No se pudo cambiar de habitacion, verifique el estado de su servidor',
                color: 'danger'

            })
        },
    });

    const handleChangeRoom = (id: string) => {
        // if()
        if (status === 'executing') return;
        execute({ newRoomId: id, estadiaId, currentRoomId })
    }

    return (
        <>
            {status === 'executing'
                ?
                //add loading
                <div className="fixed inset-0 flex items-center justify-center h-dvh w-dvw bg-white/5 backdrop-blur-md z-50">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-lime-400"></div>
                </div>
                :
                null
            }
            <div
                className="group overflow-hidden bg-gray-100  dark:bg-gray-800"
                onBlur={handleBlur}
                onFocus={handleFocus}
            >
                <img
                    alt=""
                    src={room.tipoHabitacion.imagen || '/img/room.webp'}
                    className="pointer-events-none aspect-10/7 rounded-lg object-cover outline -outline-offset-1 outline-black/5 group-hover:opacity-75 dark:outline-white/10 group-hover:scale-95 transition-transform duration-500"
                />
                <button type="button" className="absolute inset-0 focus:outline-hidden">
                    {isFocused
                        ?
                        <div
                            className='bg-lime-400 py-2 px-3 rounded-lg cursor-pointer text-black font-bold hover:-translate-y-0.5 transition-transform duration-200 mx-2'
                            onClick={() => {
                                if (status === 'executing') return;
                                handleChangeRoom(room.id)
                            }}
                        >
                            Cambiar
                        </div>
                        :
                        null
                    }
                </button>
            </div>
            <div className='px-2 text-center'>
                <p className="pointer-events-none mt-2 block truncate text-md font-bold text-lime-400 dark:text-lime-400 uppercase text-center">
                    {room.nombre}
                </p>
                <p className='pointer-events-none block text-sm font-medium text-zinc-100 dark:text-zinc-100'>{room.tipoHabitacion.nombre}</p>
                <p className="pointer-events-none block text-sm font-medium text-zinc-100 dark:text-zinc-100">{formatPrice(room.precio)}</p>
            </div>

        </>
    )
}

export default CardElement