import { getHotelById } from "@/actions/hotel/hotelActions";
import { PageProps } from "@/lib/types/page-props";
import AnalyticsChart from "./_components/AnalyticsChart";
import { subDays } from "date-fns";
import { getCampaignInsights } from "@/actions/campaign/hotelCampaignActions";
import { createClient } from "@/utils/supabase/client";
import AnalyticsViewLogger from "./_components/AnalyticsViewLogger";
// import { sendNudgeEmailHtml } from "@/utils/emails";

export default async function Analytics({
  params,
  searchParams,
}: PageProps<["hotelId"], { metrics?: string; period?: string }>) {
  const [hotel] = await getHotelById({ hotelId: params.hotelId });

  let period = undefined; // 7days, 30days, 60days, 90days
  if (searchParams.period) {
    period = searchParams.period;
  }

  let startDate: Date | undefined;
  if (period === "7days") startDate = subDays(new Date(), 7);
  if (period === "30days") startDate = subDays(new Date(), 30);
  if (period === "60days") startDate = subDays(new Date(), 60);
  if (period === "90days") startDate = subDays(new Date(), 90);

  let metrics = undefined;
  if (searchParams.metrics) {
    metrics = searchParams.metrics.split(",");
  }

  if (!hotel || !hotel.id) return null;

  const [campaigns] = await getCampaignInsights({
    startDate,
    hotelId: hotel.id,
  });

  const supabase = createClient();
  const { data: session } = await supabase.auth.getSession();
  const userId = session?.session?.user?.id;

  return (
    <div className="space-y-6 p-6">
      {userId && (
        <AnalyticsViewLogger campaigns={campaigns ?? []} userId={userId} />
      )}
      <AnalyticsChart campaigns={campaigns} />
    </div>
  );
}
