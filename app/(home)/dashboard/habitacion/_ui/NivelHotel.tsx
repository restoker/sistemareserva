
import Image from "next/image";
import FormLevelsHotel from "./FormLevelsHotel";

const NivelHotel = () => {
    return (
        <div className="h-full w-full">
            <div className="flex min-h-full items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
                <div className="w-full max-w-sm space-y-10 flex flex-col items-center">
                    <div>
                        <Image
                            width={0}
                            height={0}
                            sizes="100vw"
                            alt="Your Company"
                            src="/img/logo.svg"
                            className="mx-auto h-10 w-auto self-center"
                        />
                        <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight text-white">
                            Ingrese los niveles de su hotel
                        </h2>
                    </div>

                    <FormLevelsHotel />

                    <p className="text-center text-sm/6 text-gray-400">
                        Recuerda que el nivel de tu hotel debe ser al menos de 1 piso
                    </p>
                </div>
            </div>
        </div>
    )
}

export default NivelHotel