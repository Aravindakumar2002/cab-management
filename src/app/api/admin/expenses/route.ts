import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET() {
    const session = await getServerSession(authOptions);

    if (session?.user?.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const expenses = await prisma.expense.findMany({
            include: {
                driver: {
                    select: { name: true, phone: true }
                },
                car: {
                    select: { name: true, registrationNumber: true }
                }
            },
            orderBy: { date: "desc" },
        });

        return NextResponse.json(expenses);
    } catch (error) {
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
