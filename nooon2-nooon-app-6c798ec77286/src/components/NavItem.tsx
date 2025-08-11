"use client";

import { cn } from "@/lib/common/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { SheetClose } from "./ui/sheet";

export function NavItem({
  href,
  children,
  isRoot,
}: {
  href: string;
  children: ReactNode;
  isRoot?: true;
}) {
  const pathname = usePathname();
  const cleanHref = href.split("?")[0];
  const isActive = isRoot
    ? pathname === cleanHref
    : pathname?.startsWith(cleanHref);

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2 transition-all",
        isActive
          ? "border border-black bg-white text-black"
          : "hover:rounded-xl hover:border hover:border-black hover:bg-white hover:text-black",
        "text-black",
      )}
    >
      {children}
    </Link>
  );
}

export function NavItemMobile({
  href,
  children,
  isRoot,
}: {
  href: string;
  children: ReactNode;
  isRoot?: true;
}) {
  const pathname = usePathname();
  const cleanHref = href.split("?")[0];
  const isActive = isRoot
    ? pathname === cleanHref
    : pathname?.startsWith(cleanHref);

  return (
    <SheetClose asChild>
      <Link
        href={href}
        className={cn(
          "flex items-center gap-3 rounded-md px-3 py-2 transition-all",
          isActive ? "bg-white text-black" : "hover:bg-white hover:text-black",
          "text-black",
        )}
      >
        {children}
      </Link>
    </SheetClose>
  );
}
