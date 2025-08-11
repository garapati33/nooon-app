"use server";

import { createServerAction } from "zsa";
import { createClient } from "@/utils/supabase/server";
import {
  changeNameSchema,
  changePasswordSchema,
  completeSignUpSchema,
} from "@/schemas/authSchema";
import { getUserId } from "@/utils/getUserId";
import { prisma } from "@/utils/db/db";
import { revalidatePath } from "next/cache";

export const changePasswordAction = createServerAction()
  .input(changePasswordSchema)
  .handler(async ({ input }) => {
    const supabase = createClient();

    await supabase.auth.updateUser({ password: input.password });
  });

export const changeNameAction = createServerAction()
  .input(changeNameSchema)
  .handler(async ({ input }) => {
    const userId = await getUserId();

    await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        name: input.name,
      },
    });

    revalidatePath("/");
  });

export const completeSignUpAction = createServerAction()
  .input(completeSignUpSchema)
  .handler(async ({ input }) => {
    const userId = await getUserId();

    await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        name: input.name,
      },
    });

    const supabase = createClient();

    await supabase.auth.updateUser({ password: input.password });

    revalidatePath("/");
  });
