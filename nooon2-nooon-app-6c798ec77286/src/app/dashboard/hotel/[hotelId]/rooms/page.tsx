import { countHotelRooms } from "@/actions/hotel/hotelRoomActions";
import { SearchInput } from "@/components/SearchInput";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/common/utils";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import Pagination from "@/components/Pagination";
import { type PageProps } from "@/lib/types/page-props";
import { RoomList } from "./_components/RoomList";
import { RoomListLoading } from "./_components/RoomListLoading";
import { getUserSubscription } from "@/utils/stripe/subscription";
import { getCurrentUsage } from "@/actions/campaign/hotelCampaignActions";
import { getSubscriptionLimits } from "@/utils/stripe/subscription-limits";
import { SubscriptionAlert } from "@/components/SubscriptionAlert";
import { SubscriptionUsageBar } from "@/components/SubscriptionUsageBar";
import { Hotel, prisma } from "@/utils/db/db";
import { notFound } from "next/navigation";

export default async function HotelRoomsPage({
  params,
  searchParams,
}: PageProps<["hotelId"], { query?: string; page?: string }>) {
  const query = searchParams?.query || "";
  const currentPage = Number(searchParams?.page) || 1;

  // Get subscription and usage info
  const [totalPagesResult, subscription, [usage]] = await Promise.all([
    countHotelRooms({
      hotelId: params.hotelId,
      query,
    }),
    getUserSubscription(params.hotelId),
    getCurrentUsage({ hotelId: params.hotelId }),
  ]);

  const totalPages = totalPagesResult[0] || 1;

  const hotel = await prisma.hotel.findUnique({
    where: { id: params.hotelId },
    select: {
      id: true,
      name: true,
      customPlan: true,
      customCampaignLimit: true,
      customRoomLimit: true,
      customBenefitLimit: true,
    },
  });

  if (!hotel) return notFound();

  // Get subscription limits
  const limits = getSubscriptionLimits(subscription, hotel as Hotel);
  const canAddRoom = (usage?.rooms ?? 0) < limits.roomsPerMonth;

  return (
    <>
      {!hotel.customPlan && (
        <SubscriptionAlert
          hotelId={params.hotelId}
          title="Subscription Required"
          description="Subscribe to a plan to start creating rooms."
          show={!subscription || subscription.status !== "active"}
        />
      )}

      <SubscriptionAlert
        hotelId={params.hotelId}
        title="Room Limit Reached"
        description={
          hotel?.customPlan
            ? "Contact support to increase your custom plan limits"
            : "Upgrade your subscription to add more rooms"
        }
        show={limits.hasAccess && (usage?.rooms || 0) >= limits.roomsPerMonth}
        currentUsage={{
          used: usage?.rooms || 0,
          limit: limits.roomsPerMonth,
          unit: "rooms",
        }}
        customPlan={hotel?.customPlan}
      />

      {/* Filters, Query Params */}
      <div className="flex flex-col gap-2 md:flex-row md:gap-4">
        <SearchInput placeholder="Search Room" />
        {(subscription?.status === "active" &&
          !subscription.price.product.name.includes("Superior")) ||
          (hotel.customPlan && (
            <SubscriptionUsageBar
              usage={usage?.rooms || 0}
              limit={limits.roomsPerMonth}
              unit="rooms"
              canAdd={canAddRoom || false}
            />
          ))}

        <Link
          href={
            canAddRoom ? `/dashboard/hotel/${params.hotelId}/rooms/new` : "#"
          }
          className={cn(
            buttonVariants(),
            "gap-2",
            canAddRoom
              ? "bg-primary hover:bg-primary/90"
              : "pointer-events-none bg-gray-400 opacity-50",
          )}
          title={!canAddRoom ? "Room limit reached" : "Add new room"}
        >
          ADD NEW ROOM
          <PlusIcon size={20} color="white" />
        </Link>
      </div>

      {/* Usage Info */}
      <div className="mt-2 text-sm text-muted-foreground">
        Using {usage?.rooms ?? 0} of {limits.roomsPerMonth} rooms
      </div>

      {/* Rooms */}
      <Card className="flex-1">
        <CardHeader>
          <CardTitle>View All Rooms</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            Room types you can create campaigns for.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <Suspense fallback={<RoomListLoading />} key={query + currentPage}>
            <RoomList
              query={query}
              currentPage={currentPage}
              hotelId={params.hotelId}
            />
          </Suspense>
        </CardContent>
        <CardFooter>
          <Pagination currentPage={currentPage} totalPages={totalPages || 1} />
        </CardFooter>
      </Card>
    </>
  );
}
