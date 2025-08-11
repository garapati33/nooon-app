"use server";

import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export async function getUserId() {
  const supabase = createClient();
  const userId = (await supabase.auth.getUser()).data.user?.id;

  if (!userId) return redirect("/sign-in");
  return userId;
}
