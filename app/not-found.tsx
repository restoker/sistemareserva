import { Container } from "@/components/Container";
import Image from "next/image";
import { Icon } from '@iconify/react';
import Link from "next/link";

export default function NotFound() {
    return (
        <Container className="relative isolate flex h-dvh flex-col items-center justify-center py-20 text-center sm:py-32 w-dvw">
            <Image
                height={0}
                width={0}
                sizes="100vw"
                // style={{ width: '100%', height: '100%' }}
                className="absolute top-0 object-cover object-center -z-10 w-full h-full blur-sm"
                src={"https://cdn.cosmos.so/02be577a-e54d-46c2-ba2c-b43adac75ed1?format=jpeg"}
                alt=""
            />
            {/* <CirclesBackground className="absolute top-1/2 left-1/2 -z-10 mt-44 w-[68.125rem] -translate-x-1/2 -translate-y-1/2 stroke-gray-300/30 [mask-image:linear-gradient(to_bottom,white_20%,transparent_75%)]" /> */}
            <p className="text-9xl font-bold text-white mix-blend-difference">404</p>
            <h1 className="mt-2 text-3xl font-medium tracking-tight text-white mix-blend-difference">
                Página no encontrada
            </h1>
            <p className="mt-2 text-lg text-gray-100">
                Lo sentimos, la página que buscas no se encuentra.
            </p>
            <Link href="/login" className="mt-8 text-white hover:text-black hover:bg-white flex rounded-xl items-center gap-2 px-4 py-2">
                <Icon icon="solar:square-double-alt-arrow-left-broken" className="mr-2 h-8 w-8" />
                Regresar a inicio
            </Link>
        </Container>
    )
}