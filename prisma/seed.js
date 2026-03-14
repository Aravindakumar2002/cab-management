const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
    console.log("🧹 Cleaning database...");

    // Delete in order to avoid foreign key constraints
    await prisma.maintenance.deleteMany();
    await prisma.expense.deleteMany();
    await prisma.trip.deleteMany();
    await prisma.carAssignment.deleteMany();
    await prisma.driverProfile.deleteMany();
    await prisma.car.deleteMany();
    await prisma.user.deleteMany();

    console.log("🌱 Seeding database...");

    // 1. Create Admin
    const hashedAdminPassword = await bcrypt.hash("admin123", 10);
    const admin = await prisma.user.create({
        data: {
            name: "Admin User",
            phone: "9999999999",
            password: hashedAdminPassword,
            role: "ADMIN",
        },
    });
    console.log(`✅ Admin created: ${admin.name}`);

    // 2. Create Drivers & Profiles
    const hashedDriverPassword = await bcrypt.hash("driver123", 10);
    const driverNames = [
        "Rajesh Kumar", "Amit Singh", "Suresh Raina", "Vijay Verma", "Deepak Chahar",
        "Mohit Sharma", "Pankaj Tripathi", "Arvind Swamy", "Sunil Gavaskar", "Kapil Dev"
    ];

    const drivers = [];
    for (let i = 0; i < 10; i++) {
        const driver = await prisma.user.create({
            data: {
                name: driverNames[i],
                phone: `888888880${i}`,
                password: hashedDriverPassword,
                role: "DRIVER",
                driverProfile: {
                    create: {
                        licenseNumber: `DL-KA01-${Math.floor(100000 + Math.random() * 900000)}`,
                        address: `${10 + i}, MG Road, Bangalore`,
                        status: "ACTIVE",
                    },
                },
            },
        });
        drivers.push(driver);
    }
    console.log(`✅ 10 Drivers created.`);

    // 3. Create Cars
    const carModels = ["Toyota Innova", "Maruti Swift", "Hyundai Xcent", "Honda Amaze", "Tata Tigor"];
    const fuelTypes = ["DIESEL", "PETROL", "CNG", "ELECTRIC"];

    const cars = [];
    for (let i = 0; i < 10; i++) {
        const car = await prisma.car.create({
            data: {
                name: carModels[i % 5],
                model: "Crysta / VXI",
                registrationNumber: `KA-01-BK-${1000 + i}`,
                fuelType: fuelTypes[i % 4],
                status: "ACTIVE",
            },
        });
        cars.push(car);
    }
    console.log(`✅ 10 Cars created.`);

    // 4. Create Car Assignments
    for (let i = 0; i < 10; i++) {
        await prisma.carAssignment.create({
            data: {
                driverId: drivers[i].id,
                carId: cars[i].id,
                isActive: true,
            },
        });
    }
    console.log(`✅ Assigned drivers to cars.`);

    // 5. Create Trips & Expenses
    const platforms = ["DIRECT", "UBER", "OLA"];
    const expenseTypes = ["PETROL", "CNG", "FOOD", "TOLL", "PARKING"];

    for (let i = 0; i < 10; i++) {
        const driver = drivers[i];
        const car = cars[i];

        // 10 Trips per driver
        for (let t = 0; t < 10; t++) {
            await prisma.trip.create({
                data: {
                    driverId: driver.id,
                    carId: car.id,
                    amount: 500 + Math.random() * 1000,
                    platform: platforms[Math.floor(Math.random() * platforms.length)],
                    date: new Date(Date.now() - t * 24 * 60 * 60 * 1000), // Last 10 days
                    startLocation: "Location A",
                    destination: "Location B",
                },
            });
        }

        // 10 Expenses per driver
        for (let e = 0; e < 10; e++) {
            await prisma.expense.create({
                data: {
                    driverId: driver.id,
                    carId: car.id,
                    type: expenseTypes[Math.floor(Math.random() * expenseTypes.length)],
                    amount: 50 + Math.random() * 500,
                    date: new Date(Date.now() - e * 24 * 60 * 60 * 1000),
                    notes: "Daily expense log",
                },
            });
        }
    }
    console.log(`✅ 100 Trips and 100 Expenses logged.`);

    // 6. Maintenance Records
    for (let i = 0; i < 10; i++) {
        await prisma.maintenance.create({
            data: {
                carId: cars[i].id,
                serviceType: "Periodic Maintenance",
                cost: 2000 + Math.random() * 5000,
                date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                nextServiceDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
            },
        });
    }
    console.log(`✅ 10 Maintenance records created.`);

    console.log("🏁 Database seeding completed successfully!");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
