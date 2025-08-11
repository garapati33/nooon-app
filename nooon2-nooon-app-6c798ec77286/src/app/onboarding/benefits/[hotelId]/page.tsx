import BenefitForm from "@/features/hotels/components/benefits/BenefitForm";
import Image from "@/components/image";
export default async function BenefitsOnboardingPage({
  params,
}: {
  params: { hotelId: string };
}) {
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
        <BenefitForm hotelId={params.hotelId} />
      </div>
    </div>
  );
}
