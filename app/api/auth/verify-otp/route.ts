import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";



export async function POST(req: Request)
{
    const { email, code} = await req.json();

    const otpRecord = await prisma.oTP.findFirst({
        where: { email, code},
        orderBy: { createdAt: "desc"},
    });

    if(!otpRecord) return NextResponse.json({ error: "Invalid OTP" }, {status: 400});

    if(otpRecord.expiresAt < new Date()) return NextResponse.json({ message: "OTP expired"}, {status: 400});

    await prisma.user.update({
        where: { email },
        data:{ isVerified : true },
    });

    return NextResponse.json({ message: "Email verified successfully."});
}