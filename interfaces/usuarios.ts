export interface Usuario {
    id: string;
    name: string;
    lastname: string;
    username: string;
    email: string;
    password: string;
    image: string | null;
    firma?: string | null;
    is_active: boolean | null;
    role: "saler" | "admin" | "superadmin" | "recepcionista" | "encargado" | null;
}