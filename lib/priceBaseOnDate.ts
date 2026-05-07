import { ZonedDateTime } from "@internationalized/date";

interface DataRange {
    start: ZonedDateTime;
    end: ZonedDateTime;
}


//checkout 10 a.m
//checkin 11 a.m. 

// export const priceBaseOnDate = (dataRange: DataRange, precioHabitacion: number) => {
//     const startHour = dataRange.start.hour;
//     const endHour = dataRange.end.hour;
//     let extra = 0;

//     if (startHour >= 5 && startHour < 10) {
//         extra = precioHabitacion * 0.5;
//     }

//     if (startHour >= 1 && startHour <= 4) {
//         extra = precioHabitacion * 2;
//     }

//     if (endHour >= 12 && endHour <= 18) {
//         extra += precioHabitacion / 2;
//     }

//     if (endHour >= 19 && endHour <= 23) {
//         extra += precioHabitacion;
//     }


//     return precioHabitacion + extra;
// }

export const priceBaseOnDate = (dataRange: DataRange, precioHabitacion: number) => {
    const startHour = dataRange.start.hour;
    const startMin = dataRange.start.minute;
    const endHour = dataRange.end.hour;
    const endMin = dataRange.end.minute;

    let extra = 0;

    // early check in
    if (startHour >= 4 && (startHour <= 10 && startMin >= 2)) {
        extra += precioHabitacion * 0.5;
        return extra;
    }

    // if (startHour >= 10 && startHour < 18) {
    //     extra += 0;
    // }

    // if (startHour >= 18 && startHour < 23) {
    //     extra += precioHabitacion * 0.5;
    // }

    // if (startHour >= 23 || startHour < 5) {
    //     extra += precioHabitacion;
    // }

    // if (endHour >= 5 && endHour < 10) {
    //     extra += precioHabitacion * 0.5;
    // }

    // if (endHour >= 10 && (endHour <= 11 && endMin < 1)) {
    if (endHour >= 10 && (endHour <= 11)) {
        extra += 0;
        return extra;
    }

    if ((endHour >= 11 && endMin >= 1) && endHour < 19) {
        extra += precioHabitacion * 0.5;
        return extra;
    }

    if (endHour >= 19 || endHour <= 23) {
        extra += precioHabitacion;
        return extra;
    }

    return extra;
}


// const startHour = dataRange.start.hour;
//     const startMin = dataRange.start.minute;
//     const endHour = dataRange.end.hour;
//     const endMin = dataRange.end.minute;

//     let extra = 0;

//     // early check in
//     if (startHour >= 4 && startHour < 10) {
//         extra += precioHabitacion * 0.5;
//     }

//     // if (startHour >= 10 && startHour < 18) {
//     //     extra += 0;
//     // }

//     // if (startHour >= 18 && startHour < 23) {
//     //     extra += precioHabitacion * 0.5;
//     // }

//     // if (startHour >= 23 || startHour < 5) {
//     //     extra += precioHabitacion;
//     // }


//     // if (endHour >= 5 && endHour < 10) {
//     //     extra += precioHabitacion * 0.5;
//     // }

//     if (endHour >= 10 && (endHour <= 11 && endMin === 0)) {
//         extra += 0;
//     }

//     if ((endHour >= 11 && endMin >= 1) && (endHour < 19 && endMin < 1)) {
//         extra += precioHabitacion * 0.5;
//     }

//     if ((endHour >= 19 && endMin >= 1) || endHour <= 23) {
//         extra += precioHabitacion;
//     }

//     return extra;