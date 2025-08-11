import { listOrganizations } from "@/actions/organizationActions";
import { HotelForm } from "@/features/hotels/components/HotelForm";
import cuid from "cuid";
import { type Metadata } from "next";

export const metadata: Metadata = {
  title: "Add New Hotel",
};

export default async function NewHotelPage() {
  const [organizations] = await listOrganizations();

  const newHotelId = cuid();

  return <HotelForm organizations={organizations!} newHotelId={newHotelId} />;
}
