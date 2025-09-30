import { NextResponse } from "next/server";
import bcrypt from "bcrypt"
import nodemailer from "nodemailer"
import { prisma } from "@/app/lib/prisma";


export async function POST(req: Request)
{
    const { fullName, email, password, avatar, role } = await req.json();

    const user = await prisma.user.findUnique({ where: { email } });

    if(user)
    {
        return NextResponse.json({ error: "User is already exists" }, {status: 400});
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.create({
        data: {fullName, email, passwordHash, avatarUrl: avatar, role}
    })

    const OTP = Math.floor(100000 + Math.random()* 900000).toString();
    await prisma.oTP.create({
        data:{
            email,
            code: OTP,
            expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        },
    });

    const transporter = nodemailer.createTransport({
        service: "Gmail",
        auth: {user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });

    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "QuickCourt OTP verification",
        text: `Hello ${fullName}, your OTP is ${OTP} (valid 10 min),`,
    })

    return NextResponse.json({ message: "Signup success. OTP sent to email."})
}