"use server";

import { createServerAction } from "zsa";
import { createClient } from "@/utils/supabase/server";
import { resetPasswordSchema } from "@/schemas/authSchema";

export const resetPasswordAction = createServerAction()
  .input(resetPasswordSchema)
  .handler(async ({ input }) => {
    const supabase = createClient();

    const { data: dbUser } = await supabase.from('User').select('id').eq('email', input.email).single()

    await supabase.auth.signInWithOtp({
      email: input.email,
      options: {
        shouldCreateUser: !!dbUser, 
      },
    });
  });
