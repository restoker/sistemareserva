'use client';

import React from 'react';
import { ReactLenis } from 'lenis/react';
import { SessionProvider } from 'next-auth/react';
import { HeroUIProvider } from '@heroui/react';

const Provider = ({ children }: { children: React.ReactNode }) => {
    return (
        <HeroUIProvider>
            <SessionProvider>
                <ReactLenis root>
                    {children}
                </ReactLenis>
            </SessionProvider>
        </HeroUIProvider>
    )
}

export default Provider