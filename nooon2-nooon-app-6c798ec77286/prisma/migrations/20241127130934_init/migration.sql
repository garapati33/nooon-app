-- CreateEnum
CREATE TYPE "AccessStatus" AS ENUM ('ACCEPTED', 'PENDING', 'REJECTED');

-- CreateEnum
CREATE TYPE "MembershipRole" AS ENUM ('ADMIN', 'MEMBER');

-- CreateEnum
CREATE TYPE "Currencies" AS ENUM ('EUR', 'USD', 'GBP');

-- CreateEnum
CREATE TYPE "DealStatus" AS ENUM ('CREATED', 'PROPOSED', 'ACCEPTED', 'REJECTED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "CampaignStatus" AS ENUM ('DRAFT', 'INTERNAL', 'MATCHING', 'AWAITING_BOOKING', 'BOOKED', 'COMPLETED', 'CANCELED');

-- CreateEnum
CREATE TYPE "UserType" AS ENUM ('INFLUENCER', 'ORGANIZATION_USER', 'NOOON_WORKER');

-- CreateEnum
CREATE TYPE "Interests" AS ENUM ('Adventure', 'Luxury', 'Wellness', 'BeachAndCoastal', 'EcoFriendlyAndSustainable', 'HistoricAndCultural', 'BusinessAndCorporate', 'FamilyFriendly', 'PetFriendly', 'FoodAndCulinary', 'WineAndSpirits', 'ArtAndDesign', 'MusicAndEntertainment', 'SportsAndRecreation', 'OutdoorActivities', 'NatureAndWildlife', 'SpaAndRelaxation', 'HealthAndFitness', 'YogaAndMeditation', 'UrbanAndCityscape', 'Romantic', 'BoutiqueAndUnique', 'TechnologyAndInnovation', 'GamingAndEntertainment', 'FashionAndShopping', 'EducationalAndLearning', 'LGBTQFriendly', 'HoneymoonAndAnniversary', 'RetreatAndDetox', 'SustainableLivingAndEcoTourism');

-- CreateEnum
CREATE TYPE "AudienceInterests" AS ENUM ('TelevisionAndFilm', 'ShoppingAndRetail', 'Music', 'CoffeeTeaAndBeverages', 'CameraAndPhotography', 'FriendsFamilyAndRelationships', 'CarsAndMotorbikes', 'HomeDecorFurnitureAndGarden', 'LuxuryGoods', 'Community', 'Caring', 'AttentionToDetail', 'Adventure', 'Wellness', 'Memorability', 'Elegance');

-- CreateEnum
CREATE TYPE "FollowerCounts" AS ENUM ('Micro', 'MidTier', 'Macro', 'Mega');

-- CreateEnum
CREATE TYPE "AgeGroups" AS ENUM ('Ages_13_17', 'Ages_18_24', 'Ages_25_34', 'Ages_35_44', 'Ages_45');

-- CreateEnum
CREATE TYPE "RoomAmenities" AS ENUM ('ComplimentaryWifi', 'FlatScreenTvWithCableOrSatelliteChannels', 'MiniRefigiratorOrMinibar', 'InRoomSafe', 'AirConditioning', 'LuxuryBeddingAndLinens', 'PlushBathrobesAndSlippers', 'CoffeeAndTeaMakingFacilities', 'IronAndIroningBoard', 'Hairdryer', 'WorkDeskAndChair', 'Telephone', 'TwentyFourHourRoomService', 'DailyHouseKeeping', 'EnsuiteBathroomWithBathtub', 'WalkInShower', 'ToiletriesAndBathroomAmenities', 'InRoomDiningOptions', 'LaundryAndDryCleaningServices', 'ElectronicKeycardAccess', 'SeatingAreaWithComfortableArmchairOrSofa', 'LaptopSizedSafeForSecuringValuables', 'BlackoutCurtainsOrBlinds', 'Soundproofing', 'FitnessCenterOrGymAccess', 'SpaFacilitiesOrWellnessCenter', 'SwimmingPool', 'ConciergeServices', 'ValetParkingOrOnsiteParking', 'BusinessCenterWithPrintingAndFaxingFacilities', 'MultipleOnSiteDiningOptions');

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "status" "AccessStatus" NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrganizationMembership" (
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "role" "MembershipRole" NOT NULL,
    "userId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,

    CONSTRAINT "OrganizationMembership_pkey" PRIMARY KEY ("userId","organizationId")
);

-- CreateTable
CREATE TABLE "HotelMembership" (
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "role" "MembershipRole" NOT NULL,
    "userId" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,

    CONSTRAINT "HotelMembership_pkey" PRIMARY KEY ("userId","hotelId")
);

-- CreateTable
CREATE TABLE "Hotel" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "instagramUrl" TEXT,
    "websiteUrl" TEXT,
    "rating" TEXT,
    "address" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "imageUrl" TEXT,
    "organizationId" TEXT NOT NULL,

    CONSTRAINT "Hotel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HotelRoom" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "imageUrl" TEXT[],
    "ameneties" "RoomAmenities"[],
    "pricePerNight" DOUBLE PRECISION NOT NULL,
    "currency" "Currencies" NOT NULL,
    "description" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,

    CONSTRAINT "HotelRoom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Deal" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "posts" INTEGER NOT NULL,
    "reels" INTEGER NOT NULL,
    "stories" INTEGER NOT NULL,
    "nights" INTEGER NOT NULL,
    "status" "DealStatus" NOT NULL DEFAULT 'CREATED',
    "imageUrls" TEXT[],
    "selected_booking_window_from" TIMESTAMP(3),
    "selected_booking_window_to" TIMESTAMP(3),
    "influencerId" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,

    CONSTRAINT "Deal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Campaign" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "status" "CampaignStatus" NOT NULL,
    "max_nights" INTEGER NOT NULL,
    "booking_window_to" TIMESTAMP(3) NOT NULL,
    "booking_window_from" TIMESTAMP(3) NOT NULL,
    "follower_count" "FollowerCounts"[],
    "age_group" "AgeGroups"[],
    "gender_split" INTEGER,
    "interests" "Interests"[],
    "instructions_influencer" TEXT NOT NULL,
    "instructions_nooon" TEXT NOT NULL,
    "open_location" TEXT[],
    "countries" TEXT[],
    "cities" TEXT[],
    "hotelRoomId" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "selectedDealId" TEXT,

    CONSTRAINT "Campaign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Benefit" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "currency" "Currencies" NOT NULL,
    "imageUrl" TEXT,
    "amount" INTEGER NOT NULL DEFAULT 0,
    "hotelId" TEXT NOT NULL,

    CONSTRAINT "Benefit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BenefitToCampaign" (
    "campaignId" TEXT NOT NULL,
    "benefitId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,

    CONSTRAINT "BenefitToCampaign_pkey" PRIMARY KEY ("campaignId","benefitId")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "avatarUrl" TEXT NOT NULL DEFAULT '',
    "userType" "UserType" NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrganizationUser" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "OrganizationUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Influencer" (
    "id" TEXT NOT NULL,
    "status" "AccessStatus" NOT NULL,
    "instagram" TEXT,
    "address" TEXT,
    "phone" TEXT,
    "profile_picture" TEXT,
    "location" TEXT,
    "bio" TEXT,
    "interests" "Interests"[],
    "post_price" DOUBLE PRECISION,
    "reel_price" DOUBLE PRECISION,
    "story_price" DOUBLE PRECISION,
    "fake_followers" DOUBLE PRECISION,
    "engagement_rate" DOUBLE PRECISION,
    "follower_count" "FollowerCounts",
    "age_groups" "AgeGroups"[],
    "gender_split" INTEGER,
    "open_location" TEXT[],
    "countries" TEXT[],
    "cities" TEXT[],
    "userId" TEXT NOT NULL,
    "nationality" TEXT,

    CONSTRAINT "Influencer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NooonWorker" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "NooonWorker_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Chat" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userAId" TEXT NOT NULL,
    "userBId" TEXT NOT NULL,

    CONSTRAINT "Chat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Message" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "content" TEXT NOT NULL,
    "is_edited" BOOLEAN NOT NULL DEFAULT false,
    "fileUrl" TEXT,
    "fileName" TEXT,
    "fileType" TEXT,
    "senderId" TEXT NOT NULL,
    "chatId" TEXT NOT NULL,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OrganizationMembership_userId_idx" ON "OrganizationMembership"("userId");

-- CreateIndex
CREATE INDEX "OrganizationMembership_organizationId_idx" ON "OrganizationMembership"("organizationId");

-- CreateIndex
CREATE INDEX "HotelMembership_userId_idx" ON "HotelMembership"("userId");

-- CreateIndex
CREATE INDEX "HotelMembership_hotelId_idx" ON "HotelMembership"("hotelId");

-- CreateIndex
CREATE INDEX "Hotel_organizationId_idx" ON "Hotel"("organizationId");

-- CreateIndex
CREATE INDEX "Hotel_name_idx" ON "Hotel"("name");

-- CreateIndex
CREATE INDEX "HotelRoom_hotelId_idx" ON "HotelRoom"("hotelId");

-- CreateIndex
CREATE INDEX "Deal_influencerId_idx" ON "Deal"("influencerId");

-- CreateIndex
CREATE INDEX "Deal_campaignId_idx" ON "Deal"("campaignId");

-- CreateIndex
CREATE UNIQUE INDEX "Campaign_selectedDealId_key" ON "Campaign"("selectedDealId");

-- CreateIndex
CREATE INDEX "Campaign_hotelRoomId_idx" ON "Campaign"("hotelRoomId");

-- CreateIndex
CREATE INDEX "Campaign_hotelId_idx" ON "Campaign"("hotelId");

-- CreateIndex
CREATE INDEX "Benefit_hotelId_idx" ON "Benefit"("hotelId");

-- CreateIndex
CREATE INDEX "BenefitToCampaign_benefitId_idx" ON "BenefitToCampaign"("benefitId");

-- CreateIndex
CREATE UNIQUE INDEX "OrganizationUser_userId_key" ON "OrganizationUser"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Influencer_userId_key" ON "Influencer"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "NooonWorker_userId_key" ON "NooonWorker"("userId");

-- CreateIndex
CREATE INDEX "Chat_userAId_idx" ON "Chat"("userAId");

-- CreateIndex
CREATE INDEX "Chat_userBId_idx" ON "Chat"("userBId");

-- CreateIndex
CREATE INDEX "Message_chatId_idx" ON "Message"("chatId");

-- CreateIndex
CREATE INDEX "Message_senderId_idx" ON "Message"("senderId");

-- AddForeignKey
ALTER TABLE "OrganizationMembership" ADD CONSTRAINT "OrganizationMembership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "OrganizationUser"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrganizationMembership" ADD CONSTRAINT "OrganizationMembership_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HotelMembership" ADD CONSTRAINT "HotelMembership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "OrganizationUser"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HotelMembership" ADD CONSTRAINT "HotelMembership_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hotel" ADD CONSTRAINT "Hotel_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HotelRoom" ADD CONSTRAINT "HotelRoom_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Deal" ADD CONSTRAINT "Deal_influencerId_fkey" FOREIGN KEY ("influencerId") REFERENCES "Influencer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Deal" ADD CONSTRAINT "Deal_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_hotelRoomId_fkey" FOREIGN KEY ("hotelRoomId") REFERENCES "HotelRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_selectedDealId_fkey" FOREIGN KEY ("selectedDealId") REFERENCES "Deal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Benefit" ADD CONSTRAINT "Benefit_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BenefitToCampaign" ADD CONSTRAINT "BenefitToCampaign_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BenefitToCampaign" ADD CONSTRAINT "BenefitToCampaign_benefitId_fkey" FOREIGN KEY ("benefitId") REFERENCES "Benefit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrganizationUser" ADD CONSTRAINT "OrganizationUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Influencer" ADD CONSTRAINT "Influencer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NooonWorker" ADD CONSTRAINT "NooonWorker_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chat" ADD CONSTRAINT "Chat_userAId_fkey" FOREIGN KEY ("userAId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chat" ADD CONSTRAINT "Chat_userBId_fkey" FOREIGN KEY ("userBId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "Chat"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
