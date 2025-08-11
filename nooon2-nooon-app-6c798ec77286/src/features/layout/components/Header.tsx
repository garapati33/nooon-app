import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";

export function Header({ children }: { children: ReactNode }) {
  return (
    <header className="flex h-14 items-center gap-4 border-b bg-white px-4 lg:h-[60px] lg:px-6">
      <div className="flex md:hidden">
        <Link href="/">
          <Image
            src="/2nooon-logo-black.png"
            className="mx-auto"
            width={140}
            height={25}
            alt="Nooon Life Logo"
          />
        </Link>
      </div>
      <div className="w-full flex-1"></div>
      {children}
    </header>
  );
}
