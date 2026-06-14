import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const seedAdminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@example.com";
const seedCustomerOneEmail =
  process.env.SEED_CUSTOMER_ONE_EMAIL ?? "michael@example.com";
const seedCustomerTwoEmail =
  process.env.SEED_CUSTOMER_TWO_EMAIL ?? "sarah@example.com";

async function main() {
  // Clear existing data
  await prisma.bookingAddOn.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.addOn.deleteMany({});
  await prisma.service.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.availabilityRule.deleteMany({});

  console.log("✓ Cleared existing data");

  // Create services
  const theWorks = await prisma.service.create({
    data: {
      name: "The Works",
      slug: "the-works",
      description:
        "Complete exterior and interior detail - our most comprehensive service",
      basePrice: 29999, // $299.99
      durationMinutes: 180,
      features: [
        "Hand wash and dry",
        "Clay bar treatment",
        "Ceramic coat application",
        "Interior vacuum and detail",
        "Leather conditioning",
        "Glass treatment",
      ],
      isPopular: true,
      isActive: true,
    },
  });

  const interiorRefresh = await prisma.service.create({
    data: {
      name: "Interior Refresh",
      slug: "interior-refresh",
      description: "Deep clean and condition your vehicle's interior",
      basePrice: 14999, // $149.99
      durationMinutes: 120,
      features: [
        "Vacuum all surfaces",
        "Leather cleaning",
        "Dashboard polish",
        "Window detail",
        "Odor elimination",
      ],
      isPopular: false,
      isActive: true,
    },
  });

  const expressWash = await prisma.service.create({
    data: {
      name: "Express Wash",
      slug: "express-wash",
      description: "Quick exterior wash and dry for busy professionals",
      basePrice: 4999, // $49.99
      durationMinutes: 45,
      features: [
        "Hand wash",
        "Dry with microfiber",
        "Tire shine",
        "Quick wax buff",
      ],
      isPopular: false,
      isActive: true,
    },
  });

  console.log("✓ Created 3 services");

  // Create add-ons
  const ceramicCoating = await prisma.addOn.create({
    data: {
      name: "Ceramic Coating",
      slug: "ceramic-coating",
      description: "Long-lasting protective ceramic layer",
      price: 7999, // $79.99
      duration: 60,
      isActive: true,
    },
  });

  const petHairRemoval = await prisma.addOn.create({
    data: {
      name: "Pet Hair Removal",
      slug: "pet-hair-removal",
      description: "Specialized treatment for pet hair removal",
      price: 3999, // $39.99
      duration: 30,
      isActive: true,
    },
  });

  const engineBayDetail = await prisma.addOn.create({
    data: {
      name: "Engine Bay Detail",
      slug: "engine-bay-detail",
      description: "Professional engine bay cleaning",
      price: 4999, // $49.99
      duration: 45,
      isActive: true,
    },
  });

  const headlightRestoration = await prisma.addOn.create({
    data: {
      name: "Headlight Restoration",
      slug: "headlight-restoration",
      description: "Restore cloudy headlights to clarity",
      price: 5999, // $59.99
      duration: 30,
      isActive: true,
    },
  });

  console.log("✓ Created 4 add-ons");

  const adminUser = await prisma.user.create({
    data: {
      clerkId: "clerk_admin_seed",
      email: seedAdminEmail,
      firstName: "Admin",
      lastName: "User",
      role: "ADMIN",
      phone: "+1 555 100 2000",
    },
  });

  const customerOne = await prisma.user.create({
    data: {
      clerkId: "clerk_customer_seed_1",
      email: seedCustomerOneEmail,
      firstName: "Michael",
      lastName: "Chang",
      role: "CUSTOMER",
      phone: "+1 555 100 2001",
    },
  });

  const customerTwo = await prisma.user.create({
    data: {
      clerkId: "clerk_customer_seed_2",
      email: seedCustomerTwoEmail,
      firstName: "Sarah",
      lastName: "Jenkins",
      role: "CUSTOMER",
      phone: "+1 555 100 2002",
    },
  });

  console.log("✓ Created seed users");
  console.log(
    "  These records link to real Clerk identities automatically when the same email signs in."
  );

  // Create availability rules (Mon-Sat, 8AM-6PM)
  for (let day = 1; day <= 6; day++) {
    // 1=Monday, 6=Saturday
    await prisma.availabilityRule.create({
      data: {
        dayOfWeek: day,
        startTime: "08:00",
        endTime: "18:00",
        isBlocked: false,
      },
    });
  }

  console.log("✓ Created availability rules (Mon-Sat, 8AM-6PM)");

  const tomorrow = new Date();
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  tomorrow.setUTCHours(10, 0, 0, 0);

  const dayAfter = new Date();
  dayAfter.setUTCDate(dayAfter.getUTCDate() + 2);
  dayAfter.setUTCHours(13, 30, 0, 0);

  await prisma.booking.create({
    data: {
      userId: customerOne.id,
      serviceId: theWorks.id,
      vehicleType: "SUV",
      status: "CONFIRMED",
      scheduledDate: tomorrow,
      timeSlot: "10:00 AM",
      address: "123 Ocean Ave, Santa Monica, CA",
      basePrice: 38999,
      vehicleMultiplier: 1.3,
      addOnsTotal: ceramicCoating.price,
      taxAmount: 3759,
      totalPrice: 50757,
      paidAt: new Date(),
      addOns: {
        create: [
          {
            addOnId: ceramicCoating.id,
            price: ceramicCoating.price,
          },
        ],
      },
    },
  });

  await prisma.booking.create({
    data: {
      userId: customerTwo.id,
      serviceId: interiorRefresh.id,
      vehicleType: "SEDAN",
      status: "PENDING",
      scheduledDate: dayAfter,
      timeSlot: "1:30 PM",
      address: "55 Melrose Ave, Los Angeles, CA",
      basePrice: 16499,
      vehicleMultiplier: 1.1,
      addOnsTotal: petHairRemoval.price + headlightRestoration.price,
      taxAmount: 2280,
      totalPrice: 28777,
      addOns: {
        create: [
          {
            addOnId: petHairRemoval.id,
            price: petHairRemoval.price,
          },
          {
            addOnId: headlightRestoration.id,
            price: headlightRestoration.price,
          },
        ],
      },
    },
  });

  await prisma.booking.create({
    data: {
      userId: adminUser.id,
      serviceId: expressWash.id,
      vehicleType: "COUPE",
      status: "COMPLETED",
      scheduledDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
      timeSlot: "9:00 AM",
      address: "801 Sunset Blvd, West Hollywood, CA",
      basePrice: 4999,
      vehicleMultiplier: 1,
      addOnsTotal: engineBayDetail.price,
      taxAmount: 800,
      totalPrice: 10798,
      paidAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      addOns: {
        create: [
          {
            addOnId: engineBayDetail.id,
            price: engineBayDetail.price,
          },
        ],
      },
    },
  });

  console.log("✓ Created sample bookings");

  console.log("✓ Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
