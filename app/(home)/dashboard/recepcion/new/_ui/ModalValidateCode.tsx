'use client';

import { eliminarReservacionAction } from '@/server/actions/eliminar-reservacion-action'
import { validatCodeAction } from '@/server/actions/validate-code-for-action'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { addToast, Button, InputOtp } from '@heroui/react'
import { useAction } from 'next-safe-action/hooks'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

const ModalValidateCode = ({ open, setOpen, setIsEditable }: { open: boolean, setOpen: (open: boolean) => void, setIsEditable: (editable: boolean) => void }) => {
    const [codevalue, setCodevalue] = useState('');

    const sendVerificationCode = async () => {
        // console.log(codevalue);
        // return;
        // if (currentReservation.length === 0 || currentReservation === '' || codevalue === '' || codevalue.length === 0 || codevalue.trim().length !== 6) {
        //     addToast({
        //         title: 'Error',
        //         description: 'Ingrese un codigo válido',
        //         color: 'danger',
        //         shouldShowTimeoutProgress: true,
        //     });
        //     return;
        // }
        // TODO: Implementar envío de código de verificación
        const result = await validatCodeAction('verify', codevalue);
        if (result.ok && result.type === 'authorized') {
            addToast({
                title: 'Todo fue bien',
                description: result.msg,
                color: 'success',
                shouldShowTimeoutProgress: true,
            })
            setIsEditable(true);
            setOpen(false);
        } else {
            addToast({
                title: 'Hubo un error',
                description: result.msg,
                color: 'danger',
                shouldShowTimeoutProgress: true,
            })
        }
    }
    return (
        <>
            <Dialog
                open={open}
                onClose={() => {
                    setOpen(false);
                }}
                className="relative z-10"
            >
                <DialogBackdrop
                    transition
                    className="fixed inset-0 bg-gray-500/5 transition-opacity data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in dark:bg-gray-900/50 backdrop-blur-xl"
                />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <DialogPanel
                            transition
                            className="relative transform overflow-hidden rounded-lg bg-white px-4 pt-5 pb-4 text-left shadow-xl transition-all data-closed:translate-y-4 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in sm:my-8 sm:w-full sm:max-w-lg sm:p-6 data-closed:sm:translate-y-0 data-closed:sm:scale-95 dark:bg-gray-800 dark:outline dark:-outline-offset-1 dark:outline-white/10"
                        >

                            <div className='flex flex-col items-center'>

                                <p className="text-default-900 text-xl mb-2 font-bold">Ingrese el código de verificación</p>
                                <InputOtp
                                    color='primary'
                                    length={6}
                                    value={codevalue}
                                    onValueChange={setCodevalue}
                                    className='text-zinc-950'
                                    errorMessage='El codigo no es válido'
                                />
                                {/* <p className="text-default-500 text-small">value: {codevalue}</p> */}
                                <Button
                                    color='success'
                                    className="mt-4 rounded-md font-bold"
                                    onPress={() => sendVerificationCode()}
                                >
                                    Enviar
                                </Button>
                            </div>

                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </>
    )
}

export default ModalValidateCode