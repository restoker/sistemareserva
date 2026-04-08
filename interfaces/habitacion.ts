// export interface Habitacion {
//     id: number;
//     numero: number;
//     nivel: number;
//     categoria: string;
//     descripcion: string;
//     precio: number;
//     amenities: number[];
//     capacidad: number;
//     estado: "ocupado" | "libre" | "mantenimiento" | "reservado" | "limpieza" | null;
//     is_active: boolean;
//     nombre: string;
//     tipoHabitacion: {
//         nombre: string;
//         imagen: string | null;
//     };
//     amenitiesHabitacion: {
//         amenitiesId: number;
//         habitacionId: number;
//         id: number;
//     }[];
// }

export interface Habitacion {
    estado: "ocupado" | "libre" | "mantenimiento" | "reservado" | "limpieza" | null;
    id: string;
    is_active: boolean | null;
    nombre: string | null;
    nivel: number;
    descripcion: string | null;
    precio: number;
    numero: number;
    capacidad: number;
    imagenes: string[] | null;
    idTipo: string;
    tipoHabitacion: {
        nombre: string;
        imagen: string | null;
    };
    amenitiesHabitacion: {
        id: string;
        habitacionId: string;
        amenitiesId: string;
        amenities: {
            nombre: string;
            // imagen: string;
        } | null;
    }[];
    estadias: {
        fechaEntrada: Date;
        fechaSalida: Date;
    }[];
}[]