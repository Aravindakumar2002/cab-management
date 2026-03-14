import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import bcrypt from "bcryptjs";

export async function GET() {
    const session = await getServerSession(authOptions);

    if (session?.user?.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const drivers = await prisma.user.findMany({
            where: { role: "DRIVER" },
            include: {
                driverProfile: true,
                assignments: {
                    where: { isActive: true },
                    include: { car: true },
                }
            },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(drivers);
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
        const name = formData.get("name") as string;
        const phone = formData.get("phone") as string;
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;
        const licenseNumber = formData.get("licenseNumber") as string;
        const address = formData.get("address") as string;

        // Document Mocking
        const licenseDoc = formData.get("licenseDoc") as File;
        const aadharDoc = formData.get("aadharDoc") as File;
        const driverImage = formData.get("driverImage") as File;

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                name,
                phone,
                email: email || undefined,
                password: hashedPassword,
                role: "DRIVER",
                driverProfile: {
                    create: {
                        licenseNumber,
                        address,
                        status: "ACTIVE",
                        licenseDoc: licenseDoc ? `/uploads/lic_${Date.now()}_${licenseDoc.name}` : null,
                        aadharDoc: aadharDoc ? `/uploads/aad_${Date.now()}_${aadharDoc.name}` : null,
                        profileImage: driverImage ? `/uploads/drv_${Date.now()}_${driverImage.name}` : null,
                    },
                },
            },
        });

        return NextResponse.json(user);
    } catch (error) {
        console.error("CREATE_DRIVER_ERROR", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
