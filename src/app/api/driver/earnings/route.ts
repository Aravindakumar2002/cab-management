import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET() {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const userId = session.user.id;

        // Get driver profile
        const profile = await prisma.driverProfile.findUnique({
            where: { userId }
        });

        if (!profile) {
            return NextResponse.json({ trips: [], summary: { total: 0, count: 0 } });
        }

        const trips = await prisma.trip.findMany({
            where: { driverId: profile.id },
            orderBy: { date: "desc" },
            take: 50,
        });

        const total = trips.reduce((acc: number, t: any) => acc + Number(t.amount), 0);

        return NextResponse.json({
            trips,
            summary: {
                total,
                count: trips.length
            }
        });
    } catch (error) {
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
