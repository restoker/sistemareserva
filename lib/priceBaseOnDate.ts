import { ZonedDateTime } from "@internationalized/date";

interface DataRange {
    start: ZonedDateTime;
    end: ZonedDateTime;
}

/**
 * Calcula el recargo adicional basado en Early Check-in y Late Check-out:
 *El check-in es a las 11:00 am
 * 1. Early Check-in (Hora de Entrada):
 *    - Antes de las 5:00 am (startHour < 5):
 *      Recargo del 100% del precio de la habitación (1 habitación completa).
 *    - Entre 5:00 am y 10:00 am (startHour >= 5 y startHour < 10):
 *      Recargo del 50% del precio de la habitación (media habitación).
 *    - A partir de las 11:00 am: Sin recargo (0).
 *
 * El checkout es a las 10:00 am
 * 2. Late Check-out (Hora de Salida):
 *    - Entre 11:01 am y 9:00 pm (21:00 hrs):
 *      Recargo del 50% del precio de la habitación (media habitación).
 *    - Posterior a las 9:00 pm (21:00 hrs) hasta las 12:00 am (23:59 hrs):
 *      Recargo del 100% del precio de la habitación (1 habitación completa).
 *    - Hasta las 10:00 am: Sin recargo (0).
 *
 * @param dataRange Rango de fecha y hora de entrada y salida
 * @param precioHabitacion Precio base por noche de la habitación
 * @returns Total del recargo extra acumulado (Early Check-in + Late Check-out)
 */
export const priceBaseOnDate = (dataRange: DataRange, precioHabitacion: number): number => {
    if (!dataRange?.start || !dataRange?.end || !precioHabitacion || precioHabitacion <= 0) {
        return 0;
    }

    const startHour = dataRange.start.hour;
    const startMin = dataRange.start.minute;
    const endHour = dataRange.end.hour;
    const endMin = dataRange.end.minute;

    let extraEarlyCheckIn = 0;
    let extraLateCheckOut = 0;

    // --- 1. CÁLCULO DE EARLY CHECK-IN ---
    if (startHour < 5) {
        // Caso particular: Entrada antes de las 5:00 am -> Cobro total (1 noche)
        extraEarlyCheckIn = precioHabitacion;
    } else if (startHour >= 5 && startHour < 10) {
        // Entrada entre 5:00 am y 10:00 am -> Cobro de media habitación (50%)
        extraEarlyCheckIn = precioHabitacion * 0.5;
    }

    // --- 2. CÁLCULO DE LATE CHECK-OUT ---
    const isPastCheckOut = endHour > 11 || (endHour === 11 && endMin > 0);
    const isAfter9PM = endHour > 21 || (endHour === 21 && endMin > 0);

    if (isAfter9PM) {
        // Caso particular: Salida posterior a las 9:00 pm (21:00 hrs) hasta medianoche -> Cobro total (1 noche)
        extraLateCheckOut = precioHabitacion;
    } else if (isPastCheckOut) {
        // Salida entre 11:01 am y 9:00 pm (21:00 hrs) -> Cobro de media habitación (50%)
        extraLateCheckOut = precioHabitacion * 0.5;
    }

    return extraEarlyCheckIn + extraLateCheckOut;
};