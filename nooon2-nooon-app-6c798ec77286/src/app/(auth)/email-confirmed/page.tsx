import { Button, buttonVariants } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import Image from "@/components/image";
import Link from "next/link";

export default function EmailConfirmedPage() {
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
      <div className="mx-auto mt-9 max-w-[1320px] space-y-4 rounded-2xl bg-white px-24 py-16">
        <CheckCircle className="mx-auto size-12" strokeWidth={1.5} />
        <h2 className="text-center text-4xl font-medium">
          Email confirmed successfully!
        </h2>
        <p className="text-center text-muted-foreground">
          You can now login to the application.
        </p>
        <div className="flex justify-center">
          <Link href="/sign-in">
            <Button type="submit" className="rounded-full bg-primary px-12">
              SIGN IN
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
