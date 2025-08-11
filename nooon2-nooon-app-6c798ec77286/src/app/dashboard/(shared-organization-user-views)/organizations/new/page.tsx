import { NewOrganizationForm } from "@/features/organizations/components/NewOrganizationForm";
import { type Metadata } from "next";

export const metadata: Metadata = {
  title: "Add New Organization",
};

export default function NewOrganizationPage() {
  return <NewOrganizationForm />;
}
