'use client';

import React from 'react';
// import { ReactLenis } from 'lenis/react';
import { SessionProvider } from 'next-auth/react';
import { HeroUIProvider, ToastProvider } from '@heroui/react';

const Provider = ({ children }: { children: React.ReactNode }) => {
    return (
        <SessionProvider>
            <HeroUIProvider locale='es-PE'>
                <ToastProvider placement='top-right' />
                {/* <ReactLenis root> */}
                {children}
                {/* </ReactLenis> */}
            </HeroUIProvider>
        </SessionProvider>
    )
}

export default Provider