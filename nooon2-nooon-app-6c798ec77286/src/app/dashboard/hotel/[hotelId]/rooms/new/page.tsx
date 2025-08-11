import { HotelRoomForm } from "@/features/hotels/components/rooms/HotelRoomForm";
import { type PageProps } from "@/lib/types/page-props";

export default function NewRoomPage({ params }: PageProps<["hotelId"]>) {
  return <HotelRoomForm hotelId={params.hotelId} />;
}
