"use server";

import { createServerAction } from "zsa";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { authSchema } from "@/schemas/authSchema";

export const signUpAction = createServerAction()
  .input(authSchema)
  .handler(async ({ input }) => {
    const supabase = createClient();

    const data = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: {
          userType: input.userType,
        },
      },
    });

    if (data.error) {
      throw new Error("Error occured, message:", data.error);
    }

    redirect("/signed-up");
  });
