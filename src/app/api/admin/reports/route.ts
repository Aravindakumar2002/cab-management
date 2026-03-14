import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);

    if (session?.user?.role !== "ADMIN") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const timeframe = searchParams.get("timeframe") || "month";

    try {
        const now = new Date();
        let startDate = new Date();

        if (timeframe === "week") {
            startDate.setDate(now.getDate() - 7);
        } else if (timeframe === "month") {
            startDate.setMonth(now.getMonth() - 1);
        } else if (timeframe === "year") {
            startDate.setFullYear(now.getFullYear() - 1);
        }

        // Get all trips in timeframe
        const trips = await prisma.trip.findMany({
            where: { date: { gte: startDate } },
            select: { amount: true, date: true },
        });

        // Get all expenses in timeframe
        const expenses = await prisma.expense.findMany({
            where: { date: { gte: startDate } },
            select: { amount: true, date: true, type: true },
        });

        const totalIncome = trips.reduce((acc, trip) => acc + Number(trip.amount), 0);
        const totalExpenses = expenses.reduce((acc, exp) => acc + Number(exp.amount), 0);
        const netProfit = totalIncome - totalExpenses;

        // Grouping by category for chart
        const expenseByCategory = expenses.reduce((acc: any, exp) => {
            acc[exp.type] = (acc[exp.type] || 0) + Number(exp.amount);
            return acc;
        }, {});

        return NextResponse.json({
            totalIncome,
            totalExpenses,
            netProfit,
            expenseByCategory,
            tripCount: trips.length,
            expenseCount: expenses.length
        });
    } catch (error) {
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
