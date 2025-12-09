export default function Loading() {
    // Or a custom loading skeleton component
    return (
        <div className="flex items-center justify-center h-dvh w-dvw bg-white/5 backdrop-blur-md">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
        </div>
    )
}