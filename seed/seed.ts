
type User = {
    name: string;
    lastname: string;
    username: string;
    email: string;
    password: string;
    image: string;
    role: "saler" | "admin" | "superadmin" | 'recepcionista';
}

export const initialUserData: User[] = [
    {
        name: "roberto",
        lastname: "Admin",
        username: "roberto",
        email: "roberto@gmail.com",
        password: "roberto",
        image: "",
        role: "admin",
    },
    {
        name: "doom",
        lastname: "noname",
        username: "doom",
        email: "milthon@gmail.com",
        password: "doom",
        image: "",
        role: "superadmin",
    },
    {
        name: "saira",
        lastname: "noname",
        username: "saira",
        email: "saira@gmail.com",
        password: "saira",
        image: "",
        role: "recepcionista",
    },
]
