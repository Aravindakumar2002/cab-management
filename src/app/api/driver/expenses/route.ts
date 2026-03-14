import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { ExpenseType } from "@prisma/client";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const formData = await req.formData();
        const amount = formData.get("amount") as string;
        const type = formData.get("type") as ExpenseType;
        const notes = formData.get("notes") as string;
        const date = formData.get("date") as string;
        const carId = formData.get("carId") as string;
        const receipt = formData.get("receipt") as File;

        let receiptUrl = null;

        if (receipt && receipt.size > 0) {
            // In a real app, upload to Supabase/S3 here
            // For now, we'll just mock the URL
            receiptUrl = `/uploads/${Date.now()}_${receipt.name}`;
            console.log(`Mock upload: ${receipt.name} to ${receiptUrl}`);
        }

        const expense = await prisma.expense.create({
            data: {
                driverId: session.user.id,
                carId: carId,
                amount: parseFloat(amount),
                type,
                notes,
                date: date ? new Date(date) : new Date(),
                billPhoto: receiptUrl
            },
        });

        return NextResponse.json(expense);
    } catch (error) {
        console.error("CREATE_EXPENSE_ERROR", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function GET() {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const expenses = await prisma.expense.findMany({
            where: { driverId: session.user.id },
            include: { car: true },
            orderBy: { date: "desc" },
            take: 20
        });

        return NextResponse.json(expenses);
    } catch (error) {
        console.error("GET_EXPENSES_ERROR", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
