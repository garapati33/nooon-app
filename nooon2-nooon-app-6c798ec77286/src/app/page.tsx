export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";

export default function Home() {
  return redirect("/sign-in");
}
