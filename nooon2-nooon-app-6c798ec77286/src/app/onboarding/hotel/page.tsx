import Image from "@/components/image";
import cuid from "cuid";
import { HotelForm } from "@/features/hotels/components/HotelForm";
import { listOrganizations } from "@/actions/organizationActions";

export default async function HotelOnboarding() {
  const newHotelId = cuid();
  const [organizations, error] = await listOrganizations();

  if (error || !organizations) {
    return <div>Error loading organizations</div>;
  }

  return (
    <div className="h-full w-full bg-card p-12">
      <Image
        src="/1nooon-logo-white.png"
        fromPublicFolder
        className="mx-auto"
        width={140}
        height={25}
        alt="Nooon Life Logo"
      />
      <div className="mx-auto mt-9 max-w-[1320px] space-y-4 rounded-2xl bg-white px-4 py-16 md:px-24">
        <HotelForm
          organizations={organizations}
          newHotelId={newHotelId}
          isOnboarding={true}
        />
      </div>
    </div>
  );
}
