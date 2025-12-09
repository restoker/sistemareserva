import NextAuth, { type DefaultSession } from "next-auth";

export type ExtendUser = DefaultSession['user'] & {
    id: string,
    role: string,
    image: string,
    username: string,
}

declare module 'next-auth' {
    interface Session {
        user: ExtendUser
    }
}