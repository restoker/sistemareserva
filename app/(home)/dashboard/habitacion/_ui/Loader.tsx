import React from 'react'

const Loader = () => {
    return (
        <div className="absolute z-50 flex items-center justify-center min-h-dvh bg-white/10">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-zinc-950"></div>
        </div>
    )
}

export default Loader