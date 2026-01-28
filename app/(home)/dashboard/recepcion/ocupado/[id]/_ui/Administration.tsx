'use client';
import { cn, useDisclosure } from "@heroui/react";
import Image from "next/image";
import DejarAdelantoForm from "./DejarAdelantoForm";
import { Habitacion, Hospedaje } from "@/interfaces";

const clients = [
    // {
    //     id: 1,
    //     name: 'Dejar adelanto',
    //     imageUrl: 'https://cdn.cosmos.so/fc39d0ea-3814-41d5-af7c-d56ee4ce5bb5?format=jpeg',
    //     // lastInvoice: { date: 'December 13, 2022', dateTime: '2022-12-13', amount: '$2,000.00', status: 'Overdue' },
    // },
    {
        id: 2,
        name: 'Cambiar habitación',
        imageUrl: 'https://cdn.cosmos.so/25441cfc-46e2-466a-ad15-9c5e47ccac6b.mp4',
        lastInvoice: { date: 'January 22, 2023', dateTime: '2023-01-22', amount: '$14,000.00', status: 'Paid' },
    },
    {
        id: 3,
        name: 'Pre-cuenta',
        imageUrl: 'https://cdn.cosmos.so/f978478f-547e-402b-860e-d6a3124fa92a?format=jpeg',
        // lastInvoice: { date: 'January 23, 2023', dateTime: '2023-01-23', amount: '$7,600.00', status: 'Paid' },
    },
    {
        id: 4,
        name: 'Tarjeta de registro',
        imageUrl: 'https://cdn.cosmos.so/d7abe429-82d1-4386-a762-0d9487f19f16?format=jpeg',
        // lastInvoice: { date: 'January 23, 2023', dateTime: '2023-01-23', amount: '$7,600.00', status: 'Paid' },
    },
    {
        id: 5,
        name: 'Anular registro',
        imageUrl: 'https://cdn.cosmos.so/376b1572-c61f-43ab-b816-a61f8a822e06.mp4',
        // lastInvoice: { date: 'January 23, 2023', dateTime: '2023-01-23', amount: '$7,600.00', status: 'Paid' },
    },
]

const Administration = ({ room, hospedaje }: { room: Habitacion, hospedaje: Hospedaje }) => {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    return (
        <>
            <DejarAdelantoForm isOpen={isOpen} onOpen={onOpen} onOpenChange={onOpenChange} />
            <main>
                <div className="relative isolate overflow-hidden">
                    {/* Stats */}
                    <div
                        aria-hidden="true"
                        className="absolute top-full left-0 -z-10 mt-96 origin-top-left translate-y-40 -rotate-90 transform-gpu opacity-20 blur-3xl sm:left-1/2 sm:-mt-10 sm:-ml-96 sm:translate-y-0 sm:rotate-0 sm:opacity-50 dark:opacity-10 dark:sm:opacity-30"
                    >
                        <div
                            style={{
                                clipPath:
                                    'polygon(100% 38.5%, 82.6% 100%, 60.2% 37.7%, 52.4% 32.1%, 47.5% 41.8%, 45.2% 65.6%, 27.5% 23.4%, 0.1% 35.3%, 17.9% 0%, 27.7% 23.4%, 76.2% 2.5%, 74.2% 56%, 100% 38.5%)',
                            }}
                            className="aspect-1154/678 w-288.5 bg-linear-to-br from-[#FF80B5] to-[#9089FC]"
                        />
                    </div>
                </div>

                <div className="space-y-16 py-16 xl:space-y-20">
                    {/* Recent client list*/}
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-2xl lg:mx-0 lg:max-w-none">
                            <ul role="list" className="mt-6 grid grid-cols-1 gap-x-6 gap-y-8 lg:grid-cols-3 xl:gap-x-8">
                                <li
                                    className={
                                        cn("overflow-hidden rounded-xl outline outline-gray-200 dark:-outline-offset-1 dark:outline-white/50 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-400/50")
                                    }
                                    onClick={() => onOpenChange()}
                                >
                                    <div className="flex items-center gap-x-4 border-b border-gray-900/5 bg-gray-50 p-6 dark:border-white/10 dark:bg-gray-400/50 relative group">
                                        <Image
                                            width={0}
                                            height={0}
                                            sizes="100vw"
                                            alt={'dejar adelanto'}
                                            src={'https://cdn.cosmos.so/fc39d0ea-3814-41d5-af7c-d56ee4ce5bb5?format=jpeg'}
                                            className="absolute top-0 left-0 w-full h-full flex-none rounded-lg bg-white object-cover ring-1 ring-gray-900/10 dark:bg-gray-700 dark:ring-white/10 group-hover:scale-110 transition-transform duration-300 group-hover:blur-xs"
                                        />
                                        <div className="text-xl font-bold text-white z-10 bg-black/60 backdrop-blur-md rounded-xl p-2 group-hover:-translate-y-1 transition-transform duration-300">Dejar adelanto</div>
                                    </div>
                                </li>

                                <li
                                    className={
                                        cn("overflow-hidden rounded-xl outline outline-gray-200 dark:-outline-offset-1 dark:outline-white/50 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-400/50")
                                    }
                                >
                                    <div className="flex items-center gap-x-4 border-b border-gray-900/5 bg-gray-50 p-6 dark:border-white/10 dark:bg-gray-400/50 relative group">
                                        <video
                                            autoPlay
                                            muted
                                            loop
                                            src={'https://cdn.cosmos.so/25441cfc-46e2-466a-ad15-9c5e47ccac6b.mp4'}
                                            className="absolute top-0 left-0 w-full h-full flex-none rounded-lg object-cover ring-1 ring-gray-900/10 dark:ring-white/10 object-center z-0 group-hover:scale-110 transition-transform duration-300 group-hover:-translate-y-1 group-hover:blur-xs"
                                        ></video>
                                        <div className="text-xl font-bold text-white z-10 bg-black/60 backdrop-blur-md rounded-xl p-2 group-hover:-translate-y-1 transition-transform duration-300">Cambiar de habitación</div>
                                    </div>
                                </li>

                                <li
                                    className={
                                        cn("overflow-hidden rounded-xl outline outline-gray-200 dark:-outline-offset-1 dark:outline-white/50 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-400/50")
                                    }
                                >
                                    <div className="flex items-center gap-x-4 border-b border-gray-900/5 bg-gray-50 p-6 dark:border-white/10 dark:bg-gray-400/50 relative group">
                                        <Image
                                            width={0}
                                            height={0}
                                            sizes="100vw"
                                            alt={'pre-cuenta'}
                                            src={'https://cdn.cosmos.so/f978478f-547e-402b-860e-d6a3124fa92a?format=jpeg'}
                                            className="absolute top-0 left-0 w-full h-full flex-none rounded-lg bg-white object-cover ring-1 ring-gray-900/10 dark:bg-gray-700 dark:ring-white/10 group-hover:scale-110 transition-transform duration-300"
                                        />
                                        <div className="text-xl font-bold text-white z-10 bg-black/60 backdrop-blur-md rounded-xl p-2 group-hover:-translate-y-1 transition-transform duration-300">Pre cuenta</div>
                                    </div>
                                </li>

                                <li
                                    className={
                                        cn("overflow-hidden rounded-xl outline outline-gray-200 dark:-outline-offset-1 dark:outline-white/50 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-400/50")
                                    }
                                >
                                    <div className="flex items-center gap-x-4 border-b border-gray-900/5 bg-gray-50 p-6 dark:border-white/10 dark:bg-gray-400/50 relative group">
                                        <Image
                                            width={0}
                                            height={0}
                                            sizes="100vw"
                                            alt={'tarjeta'}
                                            src={'https://cdn.cosmos.so/2e6b3496-c0c0-448d-919f-dcc72dd5a271?format=jpeg'}
                                            className="absolute top-0 left-0 w-full h-full flex-none rounded-lg bg-white object-cover ring-1 ring-gray-900/10 dark:bg-gray-700 dark:ring-white/10 group-hover:scale-110 transition-transform duration-300 group-hover:blur-xs"
                                        />
                                        <div className="text-xl font-bold text-white z-10 bg-black/60 backdrop-blur-md rounded-xl p-2 group-hover:-translate-y-1 transition-transform duration-300">Tarjeta de registro</div>
                                    </div>
                                </li>

                                <li
                                    className={
                                        cn("overflow-hidden rounded-xl outline outline-gray-200 dark:-outline-offset-1 dark:outline-white/50 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-400/50")
                                    }
                                >
                                    <div className="flex items-center gap-x-4 border-b border-gray-900/5 bg-gray-50 p-6 dark:border-white/10 dark:bg-gray-400/50 relative group">
                                        <video
                                            autoPlay
                                            muted
                                            loop
                                            src={'https://cdn.cosmos.so/d01dd433-0536-41b8-9527-6d0ffa88d420.mp4'}
                                            className="absolute top-0 left-0 w-full h-full flex-none rounded-lg object-cover ring-1 ring-gray-900/10 dark:ring-white/10 object-center z-0 group-hover:scale-110 transition-transform duration-300 group-hover:-translate-y-1 group-hover:blur-xs"
                                        ></video>
                                        <div className="text-xl font-bold text-red-500 z-10 bg-black/60 backdrop-blur-md rounded-xl p-2 group-hover:-translate-y-1 transition-transform duration-300">Eliminar Hospedaje</div>
                                    </div>
                                </li>

                            </ul>
                        </div>
                    </div>
                </div>
            </main>
        </>
    )
}

export default Administration