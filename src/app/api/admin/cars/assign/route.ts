import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (session?.user?.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { carId, driverId } = body;

        // 1. Deactivate any existing active assignment for this car
        await prisma.carAssignment.updateMany({
            where: { carId, status: 'ACTIVE' },
            data: { status: 'INACTIVE', endDate: new Date() }
        });

        // 2. Deactivate any existing active assignment for this driver
        await prisma.carAssignment.updateMany({
            where: { driverId, status: 'ACTIVE' },
            data: { status: 'INACTIVE', endDate: new Date() }
        });

        // 3. Create new assignment
        const assignment = await prisma.carAssignment.create({
            data: {
                carId,
                driverId,
                startDate: new Date(),
                status: 'ACTIVE'
            }
        });

        return NextResponse.json(assignment);
    } catch (error) {
        console.error(error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
