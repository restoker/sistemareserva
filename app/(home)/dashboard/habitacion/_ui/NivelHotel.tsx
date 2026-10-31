import React from 'react';
import FormLevelsHotel from './FormLevelsHotel';
import { BuildingOfficeIcon } from '@heroicons/react/24/outline';

const NivelHotel = () => {
    return (
        <div className="w-full max-w-md mx-auto my-12 p-6 sm:p-8 rounded-xl border border-stone-800 bg-stone-900/70 shadow-xs text-center space-y-6">
            <div className="space-y-3">
                <div className="size-12 rounded-xl bg-stone-800 border border-stone-700/80 flex items-center justify-center mx-auto text-stone-200">
                    <BuildingOfficeIcon className="size-6 text-stone-300" />
                </div>
                <div>
                    <h2 className="text-xl font-bold tracking-tight text-stone-100">
                        Configurar Niveles del Hotel
                    </h2>
                    <p className="mt-1 text-xs text-stone-400 max-w-xs mx-auto leading-relaxed">
                        Indica la cantidad de pisos o niveles de las instalaciones antes de registrar habitaciones.
                    </p>
                </div>
            </div>

            <div className="pt-2 text-left">
                <FormLevelsHotel />
            </div>

            <p className="text-[11px] text-stone-500">
                La estructura física del hotel debe contemplar al menos 1 nivel operativo.
            </p>
        </div>
    );
};

export default NivelHotel;
