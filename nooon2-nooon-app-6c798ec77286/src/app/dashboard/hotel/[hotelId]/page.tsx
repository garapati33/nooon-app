import { getHotelById } from "@/actions/hotel/hotelActions";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/common/utils";
import { type PageProps } from "@/lib/types/page-props";
import { ArrowRight, Users, LayoutGrid, Gift, Home } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getHotelAnalyticsSummary } from "@/actions/campaign/analyticsActions";
import { UpdateAnalyticsButton } from "@/components/analytics/UpdateAnalyticsButton";
import {
  getCampaignInsights,
  listHotelCampaigns,
} from "@/actions/campaign/hotelCampaignActions";
import AnalyticsChart from "./analytics/_components/AnalyticsChart";
import { NudgeBannerClient } from "./NudgeBannerClient";

export default async function HotelIdPage({ params }: PageProps<["hotelId"]>) {
  const [hotel] = await getHotelById({ hotelId: params.hotelId });
  if (!hotel) notFound();

  const [campaigns] = await getCampaignInsights({
    startDate: new Date(0),
    hotelId: hotel.id,
  });
  const quickLinks = [
    {
      title: "Hotel Members",
      value: hotel._count.memberships,
      icon: Users,
      href: `/dashboard/hotel/${params.hotelId}/members`,
      label: "MEMBERS",
    },
    {
      title: "Campaigns",
      value: hotel._count.campaigns,
      icon: LayoutGrid,
      href: `/dashboard/hotel/${params.hotelId}/campaigns`,
      label: "CAMPAIGNS",
    },
    {
      title: "Benefits",
      value: hotel._count.benefits,
      icon: Gift,
      href: `/dashboard/hotel/${params.hotelId}/benefits`,
      label: "BENEFITS",
    },
    {
      title: "Rooms",
      value: hotel._count.rooms,
      icon: Home,
      href: `/dashboard/hotel/${params.hotelId}/rooms`,
      label: "ROOMS",
    },
  ];

  return (
    <div className="min-h-screen space-y-8 bg-gray-50/30 p-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Dashboard Overview
            </h1>
            <p className="text-gray-500">
              Welcome to {hotel.name}&apos;s dashboard
            </p>
          </div>
          {/* <UpdateAnalyticsButton hotelId={params.hotelId} /> */}
        </div>
      </div>

      <NudgeBannerClient hotelId={params.hotelId} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((item) => (
          <Card
            key={item.title}
            className="border-none bg-white shadow-sm transition-shadow hover:shadow-md"
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-gray-500">
                  {item.title}
                </CardDescription>
                <item.icon className="h-5 w-5 text-gray-400" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">
                {item.value}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Link
                href={item.href}
                className={cn(
                  buttonVariants({ variant: "secondary", size: "sm" }),
                  "w-full justify-between text-xs font-medium",
                )}
              >
                {item.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Analytics Section */}
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Analytics Overview
            </h2>
            <p className="text-sm text-gray-500">
              Track your hotel&apos;s performance and engagement metrics
            </p>
          </div>
          <Link
            href={`/dashboard/hotel/${params.hotelId}/analytics`}
            className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm text-white hover:bg-primary/90"
          >
            View All Analytics
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <AnalyticsChart campaigns={campaigns} />
      </div>
    </div>
  );
}
