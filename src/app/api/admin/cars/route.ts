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
        const cars = await prisma.car.findMany({
            include: {
                assignments: {
                    where: { isActive: true },
                    include: { driver: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(cars);
    } catch (error) {
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}

import { FuelType } from "@prisma/client";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (session?.user?.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const formData = await req.formData();
        const name = formData.get("name") as string;
        const model = formData.get("model") as string;
        const registrationNumber = formData.get("registrationNumber") as string;
        const fuelType = formData.get("fuelType") as FuelType;

        // Document Mocking (In real app, upload to storage)
        const rcDoc = formData.get("rcDoc") as File;
        const insuranceDoc = formData.get("insuranceDoc") as File;
        const carImage = formData.get("carImage") as File;

        const car = await prisma.car.create({
            data: {
                name,
                model,
                registrationNumber,
                fuelType,
                status: "ACTIVE",
                rcDoc: rcDoc ? `/uploads/rc_${Date.now()}_${rcDoc.name}` : null,
                insuranceDoc: insuranceDoc ? `/uploads/ins_${Date.now()}_${insuranceDoc.name}` : null,
                carImage: carImage ? `/uploads/img_${Date.now()}_${carImage.name}` : null,
            },
        });

        return NextResponse.json(car);
    } catch (error) {
        console.error("CREATE_CAR_ERROR", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
