'use client';

import { Lugar } from "@/interfaces"
import { useRouter } from "next/navigation";
const products = [
    {
        id: 1,
        name: 'Fusion',
        category: 'UI Kit',
        href: '#',
        price: '$49',
        imageSrc: 'https://cdn.cosmos.so/c5c9c102-329b-4251-b0ac-1087b10a4733?format=jpeg',
        //videoSrc: 'https://cdn.cosmos.so/7db0ea91-db17-4b6e-9555-374058aedc75.mp4',
        imageAlt:
            'Payment application dashboard screenshot with transaction table, financial highlights, and main clients on colorful purple background.',
    },
    {
        id: 2,
        name: 'Marketing Icon Pack',
        category: 'Icons',
        href: '#',
        price: '$19',
        //imageSrc: 'https://cdn.cosmos.so/11e77b06-9f40-4b99-94ec-8efc17af5bd7?format=jpeg',
        videoSrc: 'https://cdn.cosmos.so/67f71ec5-ff45-4b53-a5ae-b608e771a51c.mp4',
        imageAlt: 'Calendar user interface screenshot with icon buttons and orange-yellow theme.',
    },
    {
        id: 3,
        name: 'Scaffold',
        category: 'Wireframe Kit',
        href: '#',
        price: '$29',
        imageSrc: 'https://cdn.cosmos.so/57c2f081-5eb9-450a-a10f-b2cd2af064c4?format=jpeg',
        imageAlt:
            'Pricing page screenshot with tiered plan options and comparison table on colorful blue and green background.',
    },
    {
        id: 4,
        name: 'Bones',
        category: 'Wireframe Kit',
        href: '#',
        price: '$29',
        imageSrc: 'https://cdn.cosmos.so/3adea1d1-a60f-4825-a3cd-d9c48dbb3ba8?format=jpeg',
        imageAlt:
            'Application screenshot with tiered navigation and account settings form on color red and purple background.',
    },
    {
        id: 5,
        name: 'Bones',
        category: 'Wireframe Kit',
        href: '#',
        price: '$29',
        imageSrc: 'https://cdn.cosmos.so/a6e9d89a-ad48-4c6a-8de2-37a10fde1690?format=jpeg',
        imageAlt:
            'Application screenshot with tiered navigation and account settings form on color red and purple background.',
    },
    {
        id: 6,
        name: 'Bones',
        category: 'Wireframe Kit',
        href: '#',
        price: '$29',
        imageSrc: 'https://tailwindcss.com/plus-assets/img/ecommerce-images/product-page-05-related-product-04.jpg',
        imageAlt:
            'Application screenshot with tiered navigation and account settings form on color red and purple background.',
    },
]

const PlacesDashboard = ({ lugares }: { lugares: Lugar[] }) => {
    const router = useRouter();
    return (
        <div className="bg-zinc-800">
            <h2 className="font-bold text-gray-100 text-4xl mt-10 mx-auto">Seleccione dónde desea vender</h2>
            <div className="mx-auto max-w-2xl px-4 py-5 sm:px-6 lg:max-w-7xl lg:px-8">
                <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-4">
                    {lugares.map((product, i) => (
                        <div
                            key={product.id} className="group relative bg-zinc-700/40 rounded-2xl cursor-pointer border-1 border-white/20"
                            onClick={() => router.push(`/dashboard/market/venta/${product.id}`)}
                        >
                            <div className="relative">
                                {products[i].imageSrc
                                    ? <img
                                        alt={products[i].imageAlt}
                                        src={products[i].imageSrc}
                                        className="aspect-4/3 w-full rounded-lg bg-gray-400 object-cover"
                                    />
                                    :
                                    <video
                                        autoPlay
                                        loop
                                        muted
                                        src={products[i].videoSrc}
                                        className="aspect-4/3 w-full rounded-lg bg-gray-400 object-cover"
                                    ></video>
                                }
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-0 flex items-end p-4 opacity-0 group-hover:opacity-100 group-hover:transition-opacity duration-500"
                                >
                                    <div className="w-full rounded-md bg-zinc-950/70 px-4 py-2 text-center text-sm font-semibold text-gray-50 backdrop-blur-sm backdrop-filter ">
                                        Vender en este lugar
                                    </div>
                                </div>
                            </div>
                            <div className="mt-4 flex items-center justify-center space-x-8">
                                <h3>
                                    <div className="text-white font-bold uppercase group-hover:-translate-y-1 transition-transform duration-200">
                                        <span aria-hidden="true" className="absolute inset-0" />
                                        {product.nombre}
                                    </div>
                                </h3>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default PlacesDashboard