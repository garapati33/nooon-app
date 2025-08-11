import { Button } from "@/components/ui/button";
import { SignInForm } from "@/features/authentication/components/sign-in-form";
import Image from "@/components/image";
import { cn } from "@/lib/common/utils";
import Link from "next/link";
import { ArrowRight, HotelIcon } from "lucide-react";

type SignInPageProps = {};

export default async function SignInPage(props: SignInPageProps) {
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
          <h2 className="mb-16 text-center text-3xl font-bold text-secondary md:text-5xl">
            Sign in to nooon
          </h2>
          <SignInForm />
          <div className="flex justify-center">
            <p className="pt-4 text-center text-muted-foreground">
              Not a user yet?{" "}
              <Link
                className="ml-1 font-medium text-secondary underline"
                href="/sign-up"
              >
                Sign up
              </Link>
            </p>
          </div>
          <div className="mb-4">
            <p className="pt-4 text-center text-muted-foreground">
              By clicking continue, you agree to our{" "}
              <Link
                href="https://nooon.life/terms-and-conditions/"
                className="ml-1 font-medium text-secondary underline"
                target="_blank"
              >
                Terms of Service{" "}
              </Link>
              and{" "}
              <Link
                href="https://nooon.life/privacy-policy/"
                className="ml-1 font-medium text-secondary underline"
                target="_blank"
              >
                Privacy Policy
              </Link>
            </p>
          </div>
        </div>
        <div className="flex justify-center pt-4 md:pt-16">
          <Button className="flex flex-row gap-2 border-none px-4 text-lg">
            <Link href="/hotel-sign-up">Join nooon as a Hotel</Link>
            <ArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
