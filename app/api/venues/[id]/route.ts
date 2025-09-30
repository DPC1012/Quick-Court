import { authOptions } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET({ params }: { params: { id: string } }) {

    const session = await getServerSession(authOptions);

    if(!session?.user.email) return NextResponse.json({ error: "Unauthorized"}, {status: 401});

    const venue = await prisma.venue.findUnique({
        where: {
            id: params.id,
            status: "APPROVED"
        },
        select:{
           name: true,
           description: true,
           address: true,
           venueType: true,
           amenities: true,
           photos: true,
           rating: true,
            reviews: {
                select: {
                id: true,
                rating: true,
                comment: true,
                createdAt: true,
                user: {
                    select: { 
                        id: true,
                        fullName: true,
                        avatarUrl: true,
                    },
                },
              }, 
              orderBy: { createdAt: "desc"},
            },
            courts: {
                select: {
                    id: true,
                    name: true,
                    sportType: true,
                    pricePerHour: true,
                    operatingFrom: true,
                    operatingTo: true,
                },
            },
            owner: {
                select: {
                    id: true,
                    fullName: true,
                },
            },
        },
    });


    if(!venue) {
        return NextResponse.json({ error: "Venue not found"}, { status: 404 });
    }

    return NextResponse.json(venue);
}
