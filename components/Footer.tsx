"use client";

import Image from "next/image";
import Link from "next/link";

const Footer = () => {
    return (
        <footer className="bg-zinc-950">
            <div className="flex justify-end mx-auto max-w-7xl overflow-hidden px-6 py-20 sm:py-6 lg:px-8 gap-4">
                <p className="text-center text-sm/6 text-gray-400 self-end">&copy; 2025 Restoker.</p>
                <Link href="https://github.com/restoker" target="_blank" rel="noopener noreferrer">
                    <Image src="https://avatars.githubusercontent.com/u/32400065?s=40&v=4" alt="Logo" sizes='100vw' width={0} height={0} className="w-10 h-10 rounded-full cursor-pointer" />
                </Link>
            </div>
        </footer>
    )
}

export default Footer