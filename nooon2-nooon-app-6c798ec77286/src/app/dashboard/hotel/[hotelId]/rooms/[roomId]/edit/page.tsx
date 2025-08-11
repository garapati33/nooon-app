import { HotelRoomForm } from "@/features/hotels/components/rooms/HotelRoomForm";
import { type PageProps } from "@/lib/types/page-props";
import { prisma } from "@/utils/db/db";
import { notFound } from "next/navigation";

export default async function EditRoomPage({
  params,
}: PageProps<["roomId", "hotelId"]>) {
  const room = await prisma.hotelRoom.findFirst({
    where: {
      id: params.roomId,
    },
  });

  if (!room) notFound();

  return <HotelRoomForm hotelId={params.hotelId} room={room} />;
}
