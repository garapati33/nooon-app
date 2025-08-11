import { PrismaClient, Prisma, FollowerCounts, UserType } from "@prisma/client";
import cuid from "cuid";
import { faker } from "@faker-js/faker";

const prisma = new PrismaClient();
// Create users, organization, hotels ...
// And create 20 fake influencers so we can easily test influencers table functionality.

async function main() {
  console.log(`Start seeding ...`);
  //Create organization user, organization and admin membership between these two

  const organization_user = await prisma.user.create({
    data: {
      name: "organization user",
      email: "org@test.com",
      id: "d3eb05d1-9193-4d6e-a7b6-f277f1d440e5",
      userType: "ORGANIZATION_USER",
    },
  });

  await prisma.organizationUser.create({
    data: {
      userId: organization_user.id,
    },
  });

  await prisma.organization.create({
    data: {
      id: "c52705ab-63b4-4245-93a7-c9beb417f241",
      name: "Organization A",
      description: "Organization with many great hotels.",
      status: "ACCEPTED",
    },
  });

  await prisma.organizationMembership.create({
    data: {
      role: "ADMIN",
      userId: "d3eb05d1-9193-4d6e-a7b6-f277f1d440e5",
      organizationId: "c52705ab-63b4-4245-93a7-c9beb417f241",
    },
  });

  //Create two hotels under the organition and admin membership for user

  await prisma.hotel.create({
    data: {
      id: "d4095d2c-70a2-4f39-84db-3ca5db1c990d",
      name: "Hotel 1",
      organizationId: "c52705ab-63b4-4245-93a7-c9beb417f241",
      phone: "+358123456789",
    },
  });

  await prisma.hotel.create({
    data: {
      id: "66bd3e18-0bc7-4c14-95cf-6e25d87f0bea",
      name: "Hotel 2",
      organizationId: "c52705ab-63b4-4245-93a7-c9beb417f241",
      phone: "+358987654321",
    },
  });

  await prisma.hotelMembership.create({
    data: {
      role: "ADMIN",
      userId: "d3eb05d1-9193-4d6e-a7b6-f277f1d440e5",
      hotelId: "d4095d2c-70a2-4f39-84db-3ca5db1c990d",
    },
  });

  await prisma.hotelMembership.create({
    data: {
      role: "ADMIN",
      userId: "d3eb05d1-9193-4d6e-a7b6-f277f1d440e5",
      hotelId: "66bd3e18-0bc7-4c14-95cf-6e25d87f0bea",
    },
  });

  const nooon_worker = await prisma.user.create({
    data: {
      name: "nooon worker",
      email: "noo@test.com",
      id: "2c67a079-c104-4286-a8aa-815bfc02c772",
      userType: "NOOON_WORKER",
    },
  });

  await prisma.nooonWorker.create({
    data: {
      userId: nooon_worker.id,
    },
  });

  const authenticated_influencer = await prisma.user.create({
    data: {
      name: "influencer",
      email: "inf@test.com",
      id: "89fb4de3-26f8-4d91-aa87-565627627c01",
      userType: "INFLUENCER",
    },
  });

  await prisma.influencer.create({
    data: {
      userId: authenticated_influencer.id,
      status: "PENDING",
    },
  });

  const second_authenticated_influencer = await prisma.user.create({
    data: {
      name: "influencer2",
      email: "inf2@test.com",
      id: "3ff6bba4-a38c-4ec3-9cf3-e69d09c4086d",
      userType: "INFLUENCER",
    },
  });

  await prisma.influencer.create({
    data: {
      userId: second_authenticated_influencer.id,
      status: "PENDING",
    },
  });

  await prisma.organization.delete({
    where: {
      id: "c52705ab-63b4-4245-93a7-c9beb417f241",
    },
  });

  // for (let i = 0; i <= 20; i++) {
  //   const user = await prisma.user.create({
  //     data: {
  //       name: faker.person.fullName(),
  //       email: faker.internet.email(),
  //       id: cuid(),
  //       userType: "INFLUENCER",
  //     },
  //   });

  //   const influencer = await prisma.influencer.create({
  //     data: {
  //       userId: user.id,
  //       location: faker.location.city(),
  //       status: "PENDING",
  //     },
  //   });
  //   console.log(
  //     `Created user with id: ${user.id}, and influencer: ${influencer.id}`,
  //   );
  // }
  console.log(`Seeding finished.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
