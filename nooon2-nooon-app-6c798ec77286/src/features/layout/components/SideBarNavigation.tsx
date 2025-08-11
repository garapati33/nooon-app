import { Separator } from "@/components/ui/separator";
import { CircleHelp } from "lucide-react";
import Image from "@/components/image";
import Link from "next/link";
import { ReactNode } from "react";

type SideBarNavigationProps = {
  children: ReactNode;
};

export function SideBarNavigation({ children }: SideBarNavigationProps) {
  return (
    <div className="hidden md:block">
      <div className="fixed flex h-full max-h-screen flex-col gap-2 bg-card text-white md:w-[220px] lg:w-[280px]">
        <div className="flex h-14 items-center px-4 lg:h-[60px] lg:px-6">
          <Link href="/dashboard/hotels">
            <Image
              src="/1nooon-logo-white.png"
              fromPublicFolder
              alt="Nooon Life"
              width={112}
              height={20}
            />
          </Link>
        </div>
        <div className="flex-1">
          <nav className="grid items-start space-y-2 px-2 text-sm font-medium lg:px-4">
            {children}
          </nav>
        </div>
        <div className="space-y-8 p-8">
          <Separator />
          <Link href="#" className="flex items-center gap-2">
            <CircleHelp strokeWidth={1.5} />
            Need help ?
          </Link>
        </div>
      </div>
    </div>
  );
}
