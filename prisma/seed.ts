// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
import { addDays, setHours, setMinutes } from "date-fns";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  // ---------- USERS ----------
  const passwordHash = await bcrypt.hash("password123", 10);

  const users = await prisma.user.createMany({
    data: [
      {
        fullName: "Alice Johnson",
        email: "alice@example.com",
        passwordHash,
        role: "USER",
        isVerified: true,
      },
      {
        fullName: "Bob Owner",
        email: "bob@example.com",
        passwordHash,
        role: "OWNER",
        isVerified: true,
      },
      {
        fullName: "Charlie Admin",
        email: "charlie@example.com",
        passwordHash,
        role: "ADMIN",
        isVerified: true,
      },
    ],
  });

  const owner = await prisma.user.findUnique({ where: { email: "bob@example.com" } });
  const user = await prisma.user.findUnique({ where: { email: "alice@example.com" } });

  // ---------- VENUES ----------
  const venue1 = await prisma.venue.create({
    data: {
      ownerId: owner!.id,
      name: "Downtown Sports Arena",
      description: "Indoor courts for badminton and basketball",
      address: "123 Main St",
      city: "Mumbai",
      venueType: "Indoor",
      amenities: ["Parking", "Locker Room", "Cafeteria"],
      photos: [
        "https://example.com/photo1.jpg",
        "https://example.com/photo2.jpg",
      ],
      status: "APPROVED",
    },
  });

  // ---------- COURTS ----------
  const court1 = await prisma.court.create({
    data: {
      venueId: venue1.id,
      name: "Badminton Court 1",
      sportType: "Badminton",
      pricePerHour: 300,
      operatingFrom: 6,
      operatingTo: 22,
    },
  });

  const court2 = await prisma.court.create({
    data: {
      venueId: venue1.id,
      name: "Basketball Court",
      sportType: "Basketball",
      pricePerHour: 500,
      operatingFrom: 8,
      operatingTo: 20,
    },
  });

  // ---------- AVAILABILITY ----------
  await prisma.availability.createMany({
    data: [
      {
        courtId: court1.id,
        date: addDays(new Date(), 1),
        startTime: setHours(setMinutes(new Date(), 0), 6),
        endTime: setHours(setMinutes(new Date(), 0), 22),
      },
      {
        courtId: court2.id,
        date: addDays(new Date(), 1),
        startTime: setHours(setMinutes(new Date(), 0), 8),
        endTime: setHours(setMinutes(new Date(), 0), 20),
      },
    ],
  });

  // ---------- BOOKINGS ----------
  await prisma.booking.create({
    data: {
      userId: user!.id,
      courtId: court1.id,
      venueId: venue1.id,
      startAt: setHours(setMinutes(new Date(), 0), 9),
      endAt: setHours(setMinutes(new Date(), 0), 10),
      totalPrice: 300,
      status: "CONFIRMED",
    },
  });

  // ---------- REVIEWS ----------
  await prisma.review.create({
    data: {
      userId: user!.id,
      venueId: venue1.id,
      rating: 5,
      comment: "Great facilities and friendly staff!",
    },
  });

  // ---------- REPORTS ----------
  await prisma.report.create({
    data: {
      reporterId: user!.id,
      targetType: "COURT",
      targetId: court2.id,
      reason: "Court floor is slippery",
    },
  });

  console.log("✅ Seed data created successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
