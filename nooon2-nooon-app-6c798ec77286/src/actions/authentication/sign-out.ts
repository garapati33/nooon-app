"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export const signOut = async () => {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut({});
  if (error) {
    throw new Error("Error occured, message:", error);
  } else {
    redirect("/sign-in");
  }
};
