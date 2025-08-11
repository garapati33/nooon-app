import { cn } from "@/lib/common/utils";
import { PlusIcon } from "lucide-react";
import Link from "next/link";

interface SubscriptionUsageBarProps {
  usage: number;
  limit: number;
  canAdd: boolean;
  unit: string;
}

export function SubscriptionUsageBar({
  usage,
  limit,
  unit,
}: SubscriptionUsageBarProps) {
  return (
    <div className="flex items-center gap-4 md:ml-auto">
      <div className="hidden items-center gap-2 text-sm text-muted-foreground md:flex">
        <div className="h-2 w-32 overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full bg-primary transition-all"
            style={{
              width: `${(usage / limit) * 100}%`,
            }}
          />
        </div>
        <span>
          {limit - usage} {unit} remaining
        </span>
      </div>
    </div>
  );
}
