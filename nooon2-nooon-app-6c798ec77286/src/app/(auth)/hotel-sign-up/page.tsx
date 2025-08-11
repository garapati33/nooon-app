import Image from "@/components/image";
import { HotelSignUpForm } from "@/features/authentication/components/hotel-sign-up-form";

export default function HotelSignUpPage() {
  return (
    <div className="flex min-h-screen w-full flex-col px-4 py-12 md:bg-card">
      <Image
        src="/2nooon-logo-black.png"
        fromPublicFolder
        className="mx-auto"
        alt="Nooon Life Logo"
        width={200}
        height={36}
      />
      <div className="flex flex-1 flex-col justify-center">
        <div className="mx-auto mt-9 max-w-[600px] space-y-4 rounded-2xl px-4 py-16 md:border md:bg-muted md:px-24">
          <div className="mx-auto max-w-xl">
            <HotelSignUpForm />
          </div>
        </div>
        <div className="md:h-40" />
      </div>
    </div>
  );
}
