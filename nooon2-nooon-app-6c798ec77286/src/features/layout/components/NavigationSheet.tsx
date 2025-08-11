import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { CircleHelp, Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";

type NavigationSheetProps = { children: ReactNode };

export function NavigationSheet({ children }: NavigationSheetProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="shrink-0 md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="flex flex-col border-none bg-gradient-to-b from-card to-[#002C27] text-white"
      >
        <Image
          src="/1nooon-logo-white.png"
          alt="Nooon Life"
          width={112}
          height={100}
          className="ml-2"
        />
        <nav className="grid gap-2 pt-4 font-medium">{children}</nav>
        <Separator className="my-4" />
        <Link href="#" className="flex items-center gap-2">
          <CircleHelp strokeWidth={1.5} />
          Need help ?
        </Link>
      </SheetContent>
    </Sheet>
  );
}
