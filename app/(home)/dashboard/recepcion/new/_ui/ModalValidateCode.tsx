'use client';

import { validatCodeAction } from '@/server/actions/validate-code-for-action'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { addToast, Button, InputOtp } from '@heroui/react'
import { useState } from 'react'

const ModalValidateCode = ({ open, setOpen, setIsEditable }: { open: boolean, setOpen: (open: boolean) => void, setIsEditable: (editable: boolean) => void }) => {
    const [codevalue, setCodevalue] = useState('');

    const sendVerificationCode = async () => {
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
                    setCodevalue('');
                }}
                className="relative z-10"
            >
                <DialogBackdrop
                    transition
                    className="fixed inset-0 bg-zinc-950/35 transition-opacity data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out"
                />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <DialogPanel
                            transition
                            className="relative transform overflow-hidden rounded-lg border border-zinc-200 bg-white px-5 pt-5 pb-5 text-left shadow-lg transition-opacity data-closed:translate-y-4 data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out sm:my-8 sm:w-full sm:max-w-md sm:p-6 data-closed:sm:translate-y-0 data-closed:sm:scale-95" /* taste-skill-ignore */
                        >

                            <div className='flex flex-col items-center'>

                                <p className="text-zinc-950 text-base mb-1 font-semibold">Ingrese el código de verificación</p>
                                <p className="text-zinc-600 text-xs mb-4 text-center">Autorización requerida para modificar la tarifa por noche.</p>
                                <InputOtp
                                    color='default'
                                    length={6}
                                    value={codevalue}
                                    onValueChange={setCodevalue}
                                    className='text-zinc-950'
                                    errorMessage='El código no es válido'
                                />
                                <Button
                                    className="mt-5 h-9 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium px-5"
                                    onPress={() => sendVerificationCode()}
                                >
                                    Verificar código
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