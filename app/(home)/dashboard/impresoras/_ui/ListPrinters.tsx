'use client';

import { addToast } from '@heroui/react';
import React, { useEffect, useState } from 'react'

const ListPrinters = () => {
    const [dataPrint, setDataPrint] = useState([]);
    const fetchData = async () => {
        // try {
        // const localIp = await fetch()
        const data = await fetch('http://192.168.1.169:5075/api/list', {
            method: 'GET',
        }).then((res) => {

            if (res.ok) {
                return res.json();
            }
            // throw new Error('Something went wrong');
        }).catch((error) => {
            addToast({
                title: 'Error',
                description: 'No se pudo obtener la lista de impresoras',
                color: 'danger',
            })
            console.log(error);
        });
        setDataPrint(data);
        return { ok: true, msg: 'La lista de impresoras se obtuvo exitosamente' }
        // } catch (e) {
        //     console.error(e);
        //     return { ok: false, msg: 'No se pudo obtener la lista de impresoras' };
        // }
    }

    // const list = use(fetchData());

    useEffect(() => {
        fetchData();
    }, []);

    return (
        <div>
            {dataPrint?.map((printer: any) => (
                <div key={printer.name}>
                    <h3>{printer.name}</h3>
                    <p>{printer.description}</p>
                </div>
            ))}
        </div>
    );
}

export default ListPrinters