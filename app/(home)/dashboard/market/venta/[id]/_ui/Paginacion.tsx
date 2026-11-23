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
        <div className="mt-6 flex items-center justify-between border-t border-zinc-200 pt-4 text-xs text-zinc-600">
            <span className="tabular-nums">
                Página <strong className="font-semibold text-zinc-950">{currentPage}</strong> de{' '}
                <strong className="font-semibold text-zinc-950">{pagination}</strong>
            </span>
            <Pagination
                className="flex justify-end"
                color="default"
                isCompact
                showControls
                page={currentPage}
                total={pagination}
                onChange={handlePageChange}
                classNames={{
                    wrapper: 'bg-white border border-zinc-200 rounded-md',
                    item: 'bg-transparent text-zinc-700 hover:bg-zinc-100 text-xs tabular-nums',
                    cursor: 'bg-zinc-900 text-white font-semibold text-xs tabular-nums',
                    prev: 'bg-transparent text-zinc-700 hover:bg-zinc-100',
                    next: 'bg-transparent text-zinc-700 hover:bg-zinc-100',
                }}
            />
        </div>
    );
};

export default Paginacion;
