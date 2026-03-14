import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { amount, platform, startLocation, destination, notes, date } = body;

        // Get active assignment for the driver
        const assignment = await prisma.carAssignment.findFirst({
            where: {
                driverId: session.user.id,
                isActive: true,
            }
        });

        if (!assignment) {
            return new NextResponse("No active car assigned", { status: 400 });
        }

        const trip = await prisma.trip.create({
            data: {
                driverId: session.user.id,
                carId: assignment.carId,
                amount: parseFloat(amount),
                platform,
                startLocation,
                destination,
                notes,
                date: date ? new Date(date) : undefined,
            },
        });

        return NextResponse.json(trip);
    } catch (error) {
        console.error("CREATE_TRIP_ERROR", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}

export async function GET() {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const trips = await prisma.trip.findMany({
            where: { driverId: session.user.id },
            include: { car: true },
            orderBy: { date: "desc" },
            take: 20
        });

        return NextResponse.json(trips);
    } catch (error) {
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
