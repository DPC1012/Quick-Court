import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcrypt"
import { prisma } from "./prisma";
import { JWT } from "next-auth/jwt";
import { AuthOptions, Session, User } from "next-auth";


export const authOptions: AuthOptions = {
    providers: [
        Credentials({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "text"},
                password: {label: "Password", type:"password"}
            },
            async authorize(credentials) {
                if(!credentials?.email || !credentials.password) return null;

                const user = await prisma.user.findUnique({
                    where: {email: credentials?.email},
                });

                if(!user) throw new Error("No user found");

                if(!user.isVerified) throw new Error("Please verify your Email.")

                const isValid = await bcrypt.compare(credentials!.password, user.passwordHash);

                if(!isValid) throw new Error("Invalid Password");

                return {
                    id: user.id,
                    email: user.email,
                    name: user.fullName,
                    role: user.role,
                    isVerified: user.isVerified,
                }as User;
            },
        })
    ],
    session: { strategy: "jwt" },

    callbacks: {
        async jwt({ token, user }: {
            token: JWT;
            user?:User
        }): Promise<JWT> {
            if (user) {
                token.id = user.id;
                token.role = user.role;
                token.isVerified = user.isVerified;
            }
        return token;
        },

        async session({ session, token }: {
            session: Session;
            token: JWT;
        }): Promise<Session> {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.role = token.role as string;
                session.user.isVerified = token.isVerified as boolean;
            }
            return session;
        },
    }
}