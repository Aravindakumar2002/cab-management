import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { startOfDay, startOfWeek, startOfMonth, endOfDay } from "date-fns";

export async function GET() {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const userId = session.user.id;
        const isAdmin = session.user.role === "ADMIN";

        if (isAdmin) {
            // Admin Stats
            const totalCars = await prisma.car.count();
            const totalDrivers = await prisma.user.count({ where: { role: 'DRIVER' } });

            const todayStart = startOfDay(new Date());
            const monthStart = startOfMonth(new Date());

            const todayExpenses = await prisma.expense.aggregate({
                where: { date: { gte: todayStart } },
                _sum: { amount: true }
            });

            const monthExpenses = await prisma.expense.aggregate({
                where: { date: { gte: monthStart } },
                _sum: { amount: true }
            });

            return NextResponse.json({
                totalCars,
                totalDrivers,
                todayExpenses: Number(todayExpenses._sum.amount || 0),
                monthExpenses: Number(monthExpenses._sum.amount || 0)
            });
        } else {
            // Driver Stats
            const todayStart = startOfDay(new Date());
            const weekStart = startOfWeek(new Date());

            const activeCar = await prisma.carAssignment.findFirst({
                where: { driverId: userId, isActive: true },
                include: { car: true }
            });

            const todayExpenses = await prisma.expense.aggregate({
                where: {
                    driverId: userId,
                    date: { gte: todayStart }
                },
                _sum: { amount: true }
            });

            const weekExpenses = await prisma.expense.aggregate({
                where: {
                    driverId: userId,
                    date: { gte: weekStart }
                },
                _sum: { amount: true }
            });

            const recentExpenses = await prisma.expense.findMany({
                where: { driverId: userId },
                include: { car: true },
                orderBy: { date: 'desc' },
                take: 10
            });

            return NextResponse.json({
                car: activeCar?.car || null,
                todayExpenses: Number(todayExpenses._sum.amount || 0),
                weekExpenses: Number(weekExpenses._sum.amount || 0),
                recentExpenses
            });
        }
    } catch (error) {
        console.error("DASHBOARD_STATS_ERROR", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
