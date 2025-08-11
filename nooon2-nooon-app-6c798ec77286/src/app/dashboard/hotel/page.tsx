import { redirect } from "next/navigation";

export default function HotelRootPage() {
  return redirect("/dashboard/hotels");
}
