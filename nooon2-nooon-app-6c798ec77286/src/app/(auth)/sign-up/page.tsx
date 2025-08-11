import { SignUpForm } from "@/features/authentication/components/sign-up-form";
import { UserType } from "@prisma/client";
import Image from "@/components/image";

// Documentation for authentication flow, still in progress:

/**
 * New User:
 * 1. "/sign-up"
 * 2. Adds details
 * 3. Clicks sign up
 * 4. Email is sent to email and user is redirected to "/signed-up"
 * 5. User clicks link in email
 * 6. redirects user to "/auth/confirm/route.ts" <---- This is an api endpoint, that confirms email.
 * 7. Email confirmed
 * 8. TODO: Few options:
 *      - User is redirected /email-confirmed with a success. Followed with instructions on how to then login.
 *      - User is taken to /sign-in, where they will sign-in
 *      - User is taken directly to application
 *
 */

export default function SignUpPage() {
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
            <SignUpForm />
          </div>
        </div>
        <div className="md:h-40" />
      </div>
    </div>
  );
}
