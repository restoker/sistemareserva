'use client';

import dynamic from "next/dynamic";
import Timeline, { CustomMarker, DateHeader, SidebarHeader, TimelineHeaders, } from 'react-calendar-timeline';
// make sure you include the timeline stylesheet or the timeline will not be styled
import 'react-calendar-timeline/dist/style.css';
import moment from 'moment';
import { Habitacion, Reserva } from "@/interfaces";
import { reservationStore } from "@/store/reservationStore";
import { useRouter } from "next/navigation";

const ReservaGantt = ({ rooms, reservas }: { rooms: Habitacion[], reservas: Reserva[] }) => {
    // console.log(rooms);
    const { setOpenForm, setCurrentIdRoom, setRoomNumber, setPrecio, setIndice } = reservationStore();
    const router = useRouter();
    const sortRooms = rooms.sort((a, b) => a.numero - b.numero);
    // las habitaciones q se tiene
    const groups = sortRooms.map((room, index) => {
        return {
            id: index,
            title: `${room.numero} - ${room.tipoHabitacion.nombre}`,
        }
    });
    // las reservas que se hicieron
    const items = reservas.map((reserva, index) => ({
        id: reserva.id,
        group: reserva.indice,
        title: reserva.pago,
        start_time: moment(reserva.fechaEntrada),
        end_time: moment(reserva.fechaSalida),
        itemProps: {
            // these optional attributes are passed to the root <div /> of each item as <div {...itemProps} />
            'data-custom-attribute': 'Random content',
            'aria-hidden': true,
            onDoubleClick: () => { console.log('You clicked double!') },
            style: {
                background: 'fuchsia'
            }
        }
    }));
    // const items = [
    //     {
    //         id: 'uno',
    //         group: 1,
    //         title: 'item 1',
    //         start_time: moment().add(0, 'h'),
    //         end_time: moment().add(40, 'h')
    //     },
    //     {
    //         id: 'dos',
    //         group: 2,
    //         title: 'item 2',
    //         start_time: moment().add(0, 'day'),
    //         end_time: moment().add(5, 'day')
    //     },
    //     {
    //         id: 'tres',
    //         group: 3,
    //         title: 'item 3',
    //         start_time: moment().add(0, 'day'),
    //         end_time: moment().add(5, 'day'),
    //         itemProps: {
    //             // these optional attributes are passed to the root <div /> of each item as <div {...itemProps} />
    //             'data-custom-attribute': 'Random content',
    //             'aria-hidden': true,
    //             onDoubleClick: () => { console.log('You clicked double!') },
    //             className: 'weekend',
    //             style: {
    //                 background: 'green'
    //             }
    //         }
    //     },

    // ];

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
                    const { left: leftResizeProps, right: rightResizeProps } = getResizeProps();
                    const backgroundColor = itemContext.selected ? (itemContext.dragging ? "red" : 'blue') : 'purple';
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
                                    // crear ruta para editar la reserva
                                    console.log("on item click", item);
                                    router.push(`/dashboard/reservas/new?id=${item.id}&room=${item.title}`);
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
                                {itemContext.title}
                            </div>

                            {itemContext.useResizeHandle ? <div {...rightResizeProps} /> : null}
                        </div>
                    )
                }}
                // keys={keys}
                canMove={false}
                groups={groups}
                items={items}
                key={groups.length}
                defaultTimeStart={Number(moment().add(-20, 'day'))}
                defaultTimeEnd={Number(moment().add(20, 'day'))}
                canResize={false}
                traditionalZoom={true}
                sidebarWidth={200}
                onCanvasDoubleClick={(item, time, e) => {
                    //console.log(item);
                    setCurrentIdRoom(sortRooms[item as number].id);
                    setRoomNumber(sortRooms[item as number].numero);
                    setIndice(item as number);
                    // setOpenForm(true);
                    setPrecio(sortRooms[item as number].precio);
                    router.push(`/dashboard/reservas/new?room=${sortRooms[item as number].id}`);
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
                onItemClick={(item) => console.log(item)}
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
                            backgroundColor: 'peru',
                            width: '2px'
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