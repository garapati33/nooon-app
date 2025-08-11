"use server";

import { createServerAction } from "zsa";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authSchema } from "@/schemas/authSchema";
import { OnboardingStage, UserType } from "@prisma/client";
import { prisma } from "@/utils/db/db";

export const signInAction = createServerAction()
  .input(authSchema)
  .handler(async ({ input }) => {
    const supabase = createClient();

    const { error, data } = await supabase.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });

    if (error) {
      throw new Error("Error occured, message:", error);
    }

    const userType = data.user.user_metadata.userType as UserType;

    revalidatePath("/");
    if (userType === "INFLUENCER") redirect("/dashboard/influencer");
    if (userType === "NOOON_WORKER") redirect("/dashboard/worker");
    if (userType === "ORGANIZATION_USER") {
      const organizationUser = await prisma.organizationUser.findFirst({
        where: {
          userId: data.user.id,
        },
      });

      if (organizationUser?.onboardingStage !== OnboardingStage.COMPLETED) {
        redirect("/onboarding");
      } else {
        redirect("/dashboard/hotels");
      }
    }
    return;
  });
