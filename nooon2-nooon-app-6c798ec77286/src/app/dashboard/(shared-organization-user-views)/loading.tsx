import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <>
      <div className="flex flex-col gap-2 md:flex-row md:gap-4">
        <Input />
        <Button className="gap-2 bg-primary md:ml-auto">LOADING...</Button>
      </div>
      <Card className="flex h-full items-center justify-center">
        <div className="flex items-center justify-center gap-4">
          <Loader2 className="animate-spin" />
          <h3 className="text-xl font-medium">Loading...</h3>
        </div>
      </Card>
    </>
  );
}
