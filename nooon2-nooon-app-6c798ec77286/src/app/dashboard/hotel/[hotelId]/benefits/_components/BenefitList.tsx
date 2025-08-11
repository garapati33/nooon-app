import { listBenefits } from "@/actions/hotel/hotelBenefitActions";
import { BenefitListItem } from "./BenefitListItem";

type BenefitListProps = {
  query: string;
  currentPage: number;
  hotelId: string;
};

export async function BenefitList(props: BenefitListProps) {
  // await new Promise((r) => setTimeout(r, 3000));
  const { currentPage, hotelId, query } = props;

  const [benefits, error] = await listBenefits({
    hotelId,
    query,
    currentPage,
  });

  if (error || !benefits) return null;

  return benefits.map((benefit) => (
    <BenefitListItem benefit={benefit} key={benefit.id} />
  ));
}
