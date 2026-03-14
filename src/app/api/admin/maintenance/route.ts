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
        const maintenance = await prisma.maintenance.findMany({
            include: {
                car: {
                    select: { name: true, registrationNumber: true }
                }
            },
            orderBy: { date: "desc" },
        });

        return NextResponse.json(maintenance);
    } catch (error) {
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (session?.user?.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const formData = await req.formData();
        const carId = formData.get("carId") as string;
        const description = formData.get("description") as string;
        const cost = formData.get("cost") as string;
        const date = formData.get("date") as string;
        const nextServiceDate = formData.get("nextServiceDate") as string;

        const billDoc = formData.get("billDoc") as File;

        const record = await prisma.maintenance.create({
            data: {
                carId,
                description,
                cost: Number(cost),
                date: new Date(date),
                nextServiceDate: nextServiceDate ? new Date(nextServiceDate) : null,
                billDoc: billDoc ? `/uploads/mnt_${Date.now()}_${billDoc.name}` : null
            }
        });

        return NextResponse.json(record);
    } catch (error) {
        console.error("CREATE_MAINTENANCE_ERROR", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
