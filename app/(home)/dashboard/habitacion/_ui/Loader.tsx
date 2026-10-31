import React from 'react';

const Loader = () => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 backdrop-blur-xs">
            <div className="flex flex-col items-center gap-3 p-5 rounded-xl bg-stone-900 border border-stone-800 shadow-2xl">
                <div className="animate-spin rounded-full h-7 w-7 border-2 border-stone-700 border-t-emerald-400"></div>
                <span className="text-xs text-stone-300 font-medium">Procesando información...</span>
            </div>
        </div>
    );
};

export default Loader;
