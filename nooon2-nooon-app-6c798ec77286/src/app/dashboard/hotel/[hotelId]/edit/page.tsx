import { notFound } from "next/navigation";
import { HotelForm } from "@/features/hotels/components/HotelForm";
import { getHotelById } from "@/actions/hotel/hotelActions";
import { listOrganizations } from "@/actions/organizationActions";
import { PageProps } from "@/lib/types/page-props";

export default async function HotelEditPage({
  params,
}: PageProps<["hotelId"]>) {
  const [organizations] = await listOrganizations();

  const [hotel] = await getHotelById({ hotelId: params.hotelId });

  if (!hotel) notFound();

  return <HotelForm organizations={organizations!} hotel={hotel} />;
}
