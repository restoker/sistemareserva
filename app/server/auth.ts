import NextAuth from 'next-auth';

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
    secret: process.env.NEXTAUTH_SECRET,
    providers: [

    ]
})
