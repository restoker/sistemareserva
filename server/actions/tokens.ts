'use server';

import { eq } from "drizzle-orm";
import db from "..";
import crypto from 'crypto'
import { twoFactorTokens } from "../schema";

export const getTwoFactorTokenByEmail = async (email: string) => {
    try {
        const twoFactorToken = await db.query.twoFactorTokens.findFirst({
            where: (twoFactorTokens, { eq }) => eq(twoFactorTokens.email, email),
        });

        return twoFactorToken;
    } catch (e) {
        return null;
    }
}


export const getTwoFactorTokenByToken = async (token: string) => {
    try {
        const twoFactorToken = await db.query.twoFactorTokens.findFirst({
            where: (twoFactorTokens, { eq }) => eq(twoFactorTokens.token, token)
        });
        return twoFactorToken;
    } catch (e) {
        return null;
    }
}


export const generateTwoFactorToken = async (email: string, userId: string) => {
    try {
        const token = crypto.randomInt(100_000, 1_000_000).toString();
        //Hour Expiry
        const expires = new Date(new Date().getTime() + 3600 * 1000);

        const existingToken = await getTwoFactorTokenByEmail(email);

        if (existingToken) {
            await db
                .delete(twoFactorTokens)
                .where(eq(twoFactorTokens.id, existingToken.id))
        }
        const twoFactorToken = await db
            .insert(twoFactorTokens)
            .values({
                email,
                token,
                expires,
                userId: userId,
            })
            .returning();
        return twoFactorToken
    } catch (e) {
        return null
    }
}