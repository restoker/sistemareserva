'use client';

import dynamic from "next/dynamic";
import Timeline, { CustomMarker, DateHeader, SidebarHeader, TimelineHeaders, } from 'react-calendar-timeline';
// make sure you include the timeline stylesheet or the timeline will not be styled
import 'react-calendar-timeline/dist/style.css';
import moment from 'moment';
import { Habitacion, Reserva } from "@/interfaces";
import { reservationStore } from "@/store/reservationStore";
import { useRouter } from "next/navigation";
import { Tooltip } from "@heroui/react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { TruckIcon } from "@/components/IconRecojo";

const ReservaGantt = ({ rooms, reservas }: { rooms: Habitacion[], reservas: Reserva[] }) => {
    const { setCurrentIdRoom, setRoomNumber, setPrecio, setIndice } = reservationStore();
    const router = useRouter();
    const sortRooms = rooms.sort((a, b) => a.numero - b.numero);
    // las habitaciones q se tiene
    const groups = sortRooms.map((room, index) => {
        return {
            id: room.id,
            title: `${room.numero} - ${room.tipoHabitacion.nombre}`,
        }
    });


    // const estadiasNormalized = estadias.map((estadia, index) => ({
    //     id: estadia.id,
    //     group: index,
    //     title: 'OCUPADO',
    //     start_time: moment(estadia.fechaEntrada),
    //     end_time: moment(estadia.fechaSalida),
    //     color: '#ff0000',
    //     numeroHabitacion: estadia.habitacionId,
    //     isReserva: false,
    //     itemProps: {
    //         'data-custom-attribute': 'Hola',
    //         'aria-hidden': true,
    //     },
    // }));
    // console.log(sortRooms);
    const estadiasNormalized = sortRooms.filter((room, i) => {
        return room.estadias!.length !== 0;
    }).map((room, index) => {
        const estadia = room.estadias![0];
        const cantidadHuespedes = room.estadias!.length;
        return {
            id: room.id,
            group: room.id,
            title: 'OCUPADO',
            start_time: moment(estadia.fechaEntrada),
            end_time: moment(estadia.fechaSalida),
            color: '#ff0000',
            numeroHabitacion: room.id,
            pasajeros: cantidadHuespedes,
            observaciones: '',
            reservante: '',
            recojo: '',
            isReserva: false,
            reingreso: false,
            itemProps: {
                'data-custom-attribute': 'Hola',
                'aria-hidden': true,
            },
        }
    });

    // console.log(estadiasNormalized);
    // las reservas que se hicieron
    const items = reservas.map((reserva, index) => ({
        id: reserva.id,
        group: reserva.habitacionId,
        title: reserva.clienteReservante.nombreCompleto,
        start_time: moment(reserva.fechaEntrada),
        end_time: moment(reserva.fechaSalida),
        color: reserva.color,
        numeroHabitacion: reserva.habitacion?.numero,
        recojo: reserva.horaRecojo ? format(new Date(reserva.horaRecojo.toString()), "hh:mm a", { locale: es }) : '',
        isReserva: true,
        reservante: reserva.userReservante?.name || '',
        pasajeros: 0,
        reingreso: reserva.isReingreso || false,
        observaciones: reserva.observacion || '',
        itemProps: {
            // these optional attributes are passed to the root <div /> of each item as <div {...itemProps} />
            'data-custom-attribute': `${reserva.color}`,
            'aria-hidden': true,
            onDoubleClick: () => {
                // console.log('You clicked double!')
            },
            style: {
                background: 'red'
            }
        }
    }));

    const itemsNormalized = [...estadiasNormalized, ...items];

    // console.log(itemsNormalized);
    // FUNCION DE SCROLL
    // console.log(items);
    // useEffect(() => {
    //     const scrollElement = document.querySelector('.rct-scroll');
    //     if (!scrollElement) return;

    //     const MAX_DELTA_Y = 10;

    //     const handleWheel = (e) => {
    //         if (e.ctrlKey || e.metaKey || e.altKey) {
    //             const normalizedDeltaY = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), MAX_DELTA_Y);

    //             if (Math.abs(e.deltaY) > MAX_DELTA_Y) {
    //                 e.stopImmediatePropagation();
    //                 e.preventDefault();

    //                 const normalizedEvent = new WheelEvent('wheel', {
    //                     ...e,
    //                     deltaY: normalizedDeltaY,
    //                     bubbles: true,
    //                     cancelable: true,
    //                 });

    //                 e.currentTarget.dispatchEvent(normalizedEvent);
    //             }
    //         }
    //     };

    //     scrollElement.addEventListener('wheel', handleWheel, { capture: true, passive: false });

    //     return () => {
    //         scrollElement.removeEventListener('wheel', handleWheel, { capture: true });
    //     };
    // }, []);
    return (
        <div className="size-full mt-16">
            <Timeline
                // className="bg-lime-400"
                groupRenderer={({ group }) => {
                    return (
                        <div className="text-white">{group.title}</div>
                    )
                }}
                className="bg-zinc-600"
                // itemRenderer={({ item }) => <div className="text-white bg-red-400 w-full h-full flex items-center justify-center absolute top-0 left-0">{item.title}</div>}
                // itemTouchSendsClick
                itemRenderer={({ item, getItemProps, itemContext, getResizeProps, timelineContext }) => {
                    // console.log({ item });
                    // return
                    const { left: leftResizeProps, right: rightResizeProps } = getResizeProps();
                    const backgroundColor = itemContext.selected ? (itemContext.dragging ? "red" : 'blue') : `${item.color ?? '#fff'}`;//establece el color de la reserva
                    // const backgroundColor = item.itemProps && item.itemProps["data-custom-attribute"] ? `${item.itemProps["data-custom-attribute"]}` : 'white';
                    const borderColor = itemContext.resizing ? "red" : 'peru';
                    // const key = getItemProps({key}).key;
                    // console.log(item);
                    return (
                        <div
                            {...getItemProps({
                                style: {
                                    zIndex: 30,
                                    backgroundColor,
                                    color: 'white',
                                    borderColor,
                                    borderStyle: "solid",
                                    borderRadius: 4,
                                    borderLeftWidth: itemContext.selected ? 3 : 1,
                                    borderRightWidth: itemContext.selected ? 3 : 1
                                },
                                onMouseDown: () => {
                                    if (!item.isReserva) return;
                                    // crear ruta para editar la reserva
                                    // console.log("on item click", item);
                                    // router.push(`/dashboard/reservas/new?id=${item.id}&room=${sortRooms[item.group].id}`);
                                    // setCurrentIdRoom(sortRooms[item.group as number].id);
                                    setRoomNumber(item.numeroHabitacion as number);
                                    // setIndice(item.group as number);
                                    // setPrecio(sortRooms[item.group as number].precio);
                                    router.push(`/dashboard/reservas/edit?id=${item.id}&room=${item.group}`);
                                },
                            })}
                            key={item.id}
                        >
                            {itemContext.useResizeHandle ? <div {...leftResizeProps} /> : null}
                            <div
                                key={item.id}
                                style={{
                                    height: itemContext.dimensions.height,
                                    overflow: "hidden",
                                    paddingLeft: 3,
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap"
                                }}
                            >
                                {/* <Tooltip content={`${format(new Date(item.start_time.toDate()), "d 'de' MMMM 'a las' hh:mm a", { locale: es })} - ${format(new Date(item.end_time.toDate()), "d 'de' MMMM 'a las' hh:mm a", { locale: es })}`}> */}
                                <Tooltip content={
                                    <div className="px-1 py-2">
                                        <div className="text-small font-bold">{item.isReserva && !item.reingreso ? "Reserva" : item.isReserva && item.reingreso ? 'Reingreso' : "Ocupado"}</div>
                                        <div className="text-tiny">Entrada: <span>{format(new Date(item.start_time.toDate()), "d 'de' MMMM 'a las' hh:mm a", { locale: es })}</span></div>
                                        <div className="text-tiny">Salida: <span>{format(new Date(item.end_time.toDate()), "d 'de' MMMM 'a las' hh:mm a", { locale: es })}</span></div>
                                        {!item.isReserva ? <div className="text-tiny">N° de Personas: <span>{item.pasajeros}</span></div> : null}
                                        {item.recojo && item.recojo.toString() !== ""
                                            ?
                                            <div className="flex gap-5">
                                                <p className="text-red-400 text-tiny">Hora Recojo: <span className="font-bold"> {item.recojo}</span></p>
                                                <TruckIcon />
                                            </div>
                                            :
                                            null
                                        }
                                        {item.reservante !== '' && item.reservante.length > 0
                                            ?
                                            <div className="flex gap-5">
                                                <p className="text-tiny">Reserva hecha por: <span className="font-bold">{item.reservante}</span></p>
                                            </div>
                                            : null
                                        }
                                        <div className="text-tiny">Observaciones: <span>{item.observaciones}</span></div>
                                    </div>
                                }>
                                    {itemContext.title}
                                </Tooltip>
                            </div>

                            {itemContext.useResizeHandle ? <div {...rightResizeProps} /> : null}
                        </div>
                    )
                }}
                // keys={keys}
                canMove={false}
                groups={groups}
                items={itemsNormalized}
                // items={items}
                key={groups.length}
                defaultTimeStart={Number(moment().add(-20, 'day'))}//tamaño en dias de la visualizacion de el calendario
                defaultTimeEnd={Number(moment().add(20, 'day'))}//tamaño en dias de la visualizacion de el calendario
                canResize={false}
                traditionalZoom={true}
                sidebarWidth={200}
                onCanvasDoubleClick={(item, time, e) => {
                    // setCurrentIdRoom(sortRooms[item as number].id);
                    setCurrentIdRoom(item as string);
                    setRoomNumber(sortRooms.filter(room => room.id === item)[0].numero);
                    setIndice(sortRooms.findIndex(room => room.id === item));
                    // setOpenForm(true);
                    setPrecio(sortRooms.filter(room => room.id === item)[0].precio);
                    router.push(`/dashboard/reservas/new?room=${item}`);
                    // router.push(`/dashboard/reservas/new?room=${sortRooms[item as number].id}`);
                    // const html = document.querySelector('html');
                    // const body = document.querySelector('body');
                    // if (html) {
                    //     html.style.overflowY = 'hidden';
                    //     html.style.height = '100vh';
                    // }
                    // if (body) {
                    //     body.style.overflowY = 'hidden';
                    // }
                    // console.log(new Date(time).toLocaleDateString());
                }}
                onItemClick={(item) => {
                    // console.log(item)
                }}
                // onCanvasClick={(item, time, e) => {
                // console.log(item);
                // console.log('You clicked double!', e)
                // console.log(new Date(time).toLocaleDateString());
                // }}//permite seleccionar la fecha de una habitacion
                style={{
                    cursor: 'pointer',
                }}
            >
                <TimelineHeaders className="fixed top-20 z-40 rounded-2xl overflow-hidden">
                    <SidebarHeader>
                        {({ getRootProps }) => {
                            return <div {...getRootProps()} className="font-bold text-black bg-lime-400 text-center flex items-center justify-center">Habitaciones</div>;
                        }}
                    </SidebarHeader>
                    <SidebarHeader variant="right">
                        {({ getRootProps }) => {
                            return <div {...getRootProps()} className="">otro</div>;
                        }}
                    </SidebarHeader>
                    <DateHeader unit="primaryHeader" className="font-bold text-white bg-lime-400" />
                    <DateHeader />
                </TimelineHeaders>
                <CustomMarker date={Date.now()}>
                    {/* custom renderer for this marker */}
                    {({ styles, date }) => {
                        const customStyles = {
                            ...styles,
                            backgroundColor: 'red',
                            width: '4px'
                        }
                        return <div style={customStyles} />
                    }}
                </CustomMarker>
            </Timeline>
        </div>
    )
}
export const SvarGantt = dynamic(
    () => Promise.resolve(ReservaGantt),
    { ssr: false }
);

// export default ReservaGantt