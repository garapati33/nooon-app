import { Button } from "@/components/ui/button";
import { Frown } from "lucide-react";
import Image from "@/components/image";
import Link from "next/link";

export default function AuthErrorPage() {
  return (
    <div className="h-screen w-full bg-card p-12">
      <Image
        src="/1nooon-logo-white.png"
        fromPublicFolder
        className="mx-auto"
        width={140}
        height={25}
        alt="Nooon Life Logo"
      />
      <div className="mx-auto mt-9 max-w-[1320px] space-y-4 rounded-2xl bg-white px-4 py-16 md:px-24">
        <Frown className="mx-auto size-12" strokeWidth={1.5} />
        <h2 className="text-center text-2xl font-medium md:text-4xl">
          Ooops, something went wrong.
        </h2>
        <div>
          <p className="text-center text-muted-foreground">
            Authentication process has encountered a problem.
          </p>
          <p className="text-center text-muted-foreground">
            Contact support or try again later.
          </p>
        </div>
        <div className="flex justify-center">
          <Link href="/sign-in">
            <Button type="submit" className="rounded-full bg-primary px-12">
              GO BACK
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
