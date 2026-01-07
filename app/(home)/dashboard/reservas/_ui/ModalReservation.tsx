
'use client'

import { useState } from 'react'
import { Dialog, DialogBackdrop, DialogPanel } from '@headlessui/react'
import { TipoDocumento, TipoPago } from '@/interfaces'
import FormReservation from './FormReservation'
import { reservationStore } from '@/store/reservationStore'
import { Habitacion } from '@/interfaces'
import { Reserva } from '@/interfaces'

const ModalReservation = ({ tiposDocumento, tiposPago, habitaciones, reservas }: { tiposDocumento: TipoDocumento[], tiposPago: TipoPago[], habitaciones: Habitacion[], reservas: Reserva[] }) => {
    // const [open, setOpen] = useState(true);
    const { openForm, setOpenForm, cleanPrecio, cleanCurrentRoom, cleanRoomNumber } = reservationStore();
    return (
        <div>
            <Dialog
                open={openForm}
                onClose={() => {
                    cleanPrecio();
                    cleanCurrentRoom();
                    cleanRoomNumber();
                    setOpenForm(false);
                }}
                className="relative z-50"
            >
                <DialogBackdrop
                    transition
                    className="fixed inset-0 bg-zinc-950/5 backdrop-blur-md transition-opacity data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in"
                />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <DialogPanel
                            transition
                            className="relative transform overflow-hidden rounded-lg bg-zinc-950 px-4 pt-5 pb-4 text-left shadow-xl outline -outline-offset-1 outline-white/10 transition-all data-closed:translate-y-4 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in sm:my-8 sm:w-full sm:max-w-lg sm:p-6 data-closed:sm:translate-y-0 data-closed:sm:scale-95"
                        >
                            <div>
                                <FormReservation tiposDocumento={tiposDocumento} tiposPago={tiposPago} habitaciones={habitaciones} reservas={reservas} />
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </div>
    )
}

export default ModalReservation