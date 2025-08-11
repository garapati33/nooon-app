import { redirect } from "next/navigation";

export default function OrganizationRootPage() {
  return redirect("/dashboard/organizations");
}
