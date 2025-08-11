"use server";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { createClient } from "@/utils/supabase/server";
import { prisma } from "@/utils/db/db";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { getInitials } from "@/lib/common/getInitials";
import Link from "next/link";
import EditProfileModal from "@/features/authentication/components/editProfileModal";
import { signOut } from "@/actions/authentication/sign-out";

export async function ProfileDropdown() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userProfile = await prisma.user.findFirstOrThrow({
    where: {
      id: user?.id,
    },
  });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Avatar className="cursor-pointer border">
            <AvatarImage />
            <AvatarFallback>{getInitials(userProfile.name)}</AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {userProfile.userType === "INFLUENCER" && (
            <DropdownMenuItem asChild>
              <Link
                href="/dashboard/influencer/edit"
                className="cursor-pointer"
              >
                Edit profile
              </Link>
            </DropdownMenuItem>
          )}
          {userProfile.userType !== "INFLUENCER" && (
            <DropdownMenuItem asChild>
              <Link href="?settings=profile" className="cursor-pointer">
                Edit username
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild>
            <Link href="?settings=password" className="cursor-pointer">
              Change password
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link
              href="https://nooon.life/resources/"
              target="_blank"
              className="cursor-pointer"
            >
              Support
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <form action={signOut}>
              <button type="submit" className="w-full text-left">
                Logout
              </button>
            </form>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <EditProfileModal name={userProfile.name} />
    </>
  );
}
