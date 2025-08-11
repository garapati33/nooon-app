import { InfluencerForm } from "@/features/influencers/InfluencerForm";
import { notFound } from "next/navigation";
import { getInfluencerByIdAction } from "@/actions/workerActions";
import { PageProps } from "@/lib/types/page-props";

export default async function InfluencerIdPage({
  params,
  searchParams,
}: PageProps<
  ["influencerId"],
  { query?: string; page?: string; status?: string }
>) {
  const returnUrl = `/dashboard/worker/influencers?${
    searchParams.query ? `query=${searchParams.query}&` : ""
  }${searchParams.page ? `page=${searchParams.page}&` : ""}${
    searchParams.status ? `status=${searchParams.status}` : ""
  }`.replace(/\&$/, "");

  const [influencer] = await getInfluencerByIdAction({
    influencerId: params.influencerId,
  });

  if (!influencer) notFound();

  return (
    <InfluencerForm
      userRole="NOOON_WORKER"
      influencer={influencer}
      returnUrl={returnUrl}
    />
  );
}
