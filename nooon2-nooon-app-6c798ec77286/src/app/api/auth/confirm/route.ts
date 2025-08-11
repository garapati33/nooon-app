import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { UserType, prisma } from "@/utils/db/db";
import { OnboardingStage } from "@/utils/db/db";

/**
 * After user signs-up and confirms email via link -> verify with provided code
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  // If user doesn't have yet a password, we redirect them to the password/name setup
  const completeSignUp = searchParams.get("complete-signup") === "true";
  if (token_hash && type) {
    const supabase = createClient();
    // TODO: Verify OTP signs in the user, we probably don't want that or do we?
    const {
      error,
      data: { user },
    } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });
    const userType = user?.user_metadata.userType as UserType;
    if (type !== "signup") {
      const redirectPath = completeSignUp ? "complete-signup" : "password";
      // Magic link login / reset password
      if (userType === "ORGANIZATION_USER")
        redirect(`/dashboard/organizations?settings=${redirectPath}`);
      if (userType === "INFLUENCER")
        redirect(`/dashboard/influencer?settings=${redirectPath}`);
      if (userType === "NOOON_WORKER")
        redirect(`/dashboard/worker?settings=${redirectPath}`);
    } else {
      // Email verification --> create new account
      if (!error && user) {
        const createdNewUser = await prisma.user.create({
          data: {
            email: user.email!, // we only use email authentication, so this field is actually here
            userType,
            name: user.email!,
            id: user.id,
          },
        });
        if (createdNewUser.userType === "ORGANIZATION_USER") {
          await prisma.organizationUser.create({
            data: {
              userId: createdNewUser.id,
              onboardingStage: OnboardingStage.NEW_ACCOUNT,
              onboardingCompleted: false,
            },
          });
          redirect("/onboarding");
        }
        if (createdNewUser.userType === "INFLUENCER") {
          await prisma.influencer.create({
            data: {
              userId: createdNewUser.id,
              status: "PENDING",
            },
          });
        }
        if (createdNewUser.userType === "NOOON_WORKER") {
          await prisma.nooonWorker.create({
            data: {
              userId: createdNewUser.id,
            },
          });
        }
        redirect("/email-confirmed");
      }
    }
  }
  // redirect the user to an error page with some instructions
  redirect("/auth-error");
}
