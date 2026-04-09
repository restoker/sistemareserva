
import { Pagination } from '@heroui/react'
import React from 'react'

const Paginacion = ({ pagination }: { pagination: number }) => {
    return (
        <>
            <Pagination
                className='mt-10 flex justify-center'
                showShadow
                color="warning"
                isCompact
                showControls
                initialPage={1}
                total={pagination}
            />
        </>
    )
}

export default Paginacion