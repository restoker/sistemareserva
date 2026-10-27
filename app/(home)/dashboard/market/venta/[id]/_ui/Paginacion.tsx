'use client';

import { Pagination } from '@heroui/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

const Paginacion = ({
    pagination,
    currentPage = 1,
}: {
    pagination: number;
    currentPage?: number;
}) => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    if (pagination <= 1) return null;

    const handlePageChange = (newPage: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('page', String(newPage));
        router.push(`${pathname}?${params.toString()}`);
    };

    return (
        <div className="mt-6 flex items-center justify-between border-t border-zinc-800/80 pt-4 text-xs text-zinc-400">
            <span className="tabular-nums">
                Página <strong className="text-zinc-200">{currentPage}</strong> de{' '}
                <strong className="text-zinc-200">{pagination}</strong>
            </span>
            <Pagination
                className="flex justify-end"
                color="success"
                isCompact
                showControls
                page={currentPage}
                total={pagination}
                onChange={handlePageChange}
                classNames={{
                    wrapper: 'bg-zinc-900 border border-zinc-800 rounded-lg',
                    item: 'bg-transparent text-zinc-300 text-xs tabular-nums',
                    cursor: 'bg-lime-400 text-zinc-950 font-semibold text-xs tabular-nums',
                }}
            />
        </div>
    );
};

export default Paginacion;
