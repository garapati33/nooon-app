import { listHotelRooms } from "@/actions/hotel/hotelRoomActions";
import { RoomListItem } from "./RoomListItem";

type RoomListProps = {
  query: string;
  currentPage: number;
  hotelId: string;
};

export async function RoomList(props: RoomListProps) {
  const { currentPage, hotelId, query } = props;

  const [rooms, error] = await listHotelRooms({
    hotelId,
    query,
    currentPage,
  });

  if (error || !rooms) return null;

  return rooms.map((room) => <RoomListItem room={room} key={room.id} />);
}
