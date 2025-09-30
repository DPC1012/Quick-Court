import { authOptions } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 400 });
  }

  if (session.user.role !== "ADMIN" && session.user.role !== "OWNER")
    return NextResponse.json(
      { error: "User can't access it" },
      { status: 403 }
    );

  const bookings = await prisma.booking.findMany({
    where: { userId: params.id },
    select: {
      id: true,
      startAt: true,
      endAt: true,
      status: true,
      totalPrice: true,
      court: {
        select: {
          name: true,
          sportType: true,
        },
      },
      venue: {
        select: {
          name: true,
          address: true,
        },
      },
    },
    orderBy: { startAt: "desc" },
  });

  return NextResponse.json(bookings);
}
