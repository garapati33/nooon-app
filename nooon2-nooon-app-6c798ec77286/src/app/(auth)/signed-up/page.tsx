import { MailCheck } from "lucide-react";
import Image from "@/components/image";

export default function SignedUpPage() {
  return (
    <div className="min-h-screen w-full bg-card p-12">
      <Image
        src="/1nooon-logo-white.png"
        fromPublicFolder
        className="mx-auto"
        width={140}
        height={25}
        alt="Nooon Life Logo"
      />
      <div className="mx-auto mt-9 max-w-[1320px] space-y-4 rounded-2xl bg-white px-4 py-16 md:px-24">
        <MailCheck className="mx-auto size-12" strokeWidth={1.5} />
        <h2 className="text-center text-2xl font-medium md:text-4xl">
          We&apos;ve sent you an e-mail.
        </h2>
        <p className="text-center text-muted-foreground">
          Click the link that was provided in the email that we have sent to
          you.
        </p>
      </div>
    </div>
  );
}
