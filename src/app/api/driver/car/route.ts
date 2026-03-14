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

        // Get active assignment for the user
        const assignment = await prisma.carAssignment.findFirst({
            where: {
                driverId: userId,
                isActive: true
            },
            include: {
                car: true
            },
            orderBy: {
                assignedAt: 'desc'
            }
        });

        if (!assignment) {
            return NextResponse.json({ car: null });
        }

        return NextResponse.json({ car: assignment.car });
    } catch (error) {
        console.error("Error fetching driver car:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
