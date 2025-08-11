import { notFound } from "next/navigation";
import BenefitForm from "@/features/hotels/components/benefits/BenefitForm";
import { prisma } from "@/utils/db/db";
import { type PageProps } from "@/lib/types/page-props";

export default async function BenefitEditPage({
  params,
}: PageProps<["benefitId" | "hotelId"]>) {
  const benefit = await prisma.benefit.findFirst({
    where: {
      id: params.benefitId,
    },
  });

  if (!benefit) notFound();

  return <BenefitForm hotelId={params.hotelId} benefit={benefit} />;
}
