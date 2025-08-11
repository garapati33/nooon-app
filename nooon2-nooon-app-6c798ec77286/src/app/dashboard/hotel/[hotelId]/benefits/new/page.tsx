"use server";

import BenefitForm from "@/features/hotels/components/benefits/BenefitForm";
import { type PageProps } from "@/lib/types/page-props";

export default async function NewBenefit({ params }: PageProps<["hotelId"]>) {
  return <BenefitForm hotelId={params.hotelId} />;
}
