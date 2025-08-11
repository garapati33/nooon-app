import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export default function InfluencerLoading() {
  return (
    <Card className="flex h-full items-center justify-center">
      <div className="flex items-center justify-center gap-4">
        <Loader2 className="animate-spin" />
        <h3 className="text-xl font-medium">Loading...</h3>
      </div>
    </Card>
  );
}
