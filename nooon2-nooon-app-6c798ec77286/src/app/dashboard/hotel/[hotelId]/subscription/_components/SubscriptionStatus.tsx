"use client";

interface SubscriptionStatusProps {
  currentSubscription: {
    price?: {
      product: {
        name: string;
      };
    };
    status?: string;
    currentPeriodEnd?: Date;
  } | null;
}

export function SubscriptionStatus({
  currentSubscription,
}: SubscriptionStatusProps) {
  if (!currentSubscription) return null;

  const endDate = currentSubscription.currentPeriodEnd;
  const isIndefinite = false;
  const planName =
    currentSubscription.price?.product.name.split(" ")[0] || "No Plan";

  return (
    <div className="flex gap-4">
      <div className="flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2">
        <span className="text-sm text-muted-foreground">
          Your current subscription
        </span>
        <span className="font-medium">{planName}</span>
      </div>

      <div className="flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2">
        <span className="text-sm text-muted-foreground">
          Subscription ending
        </span>
        <span className="font-medium">
          {isIndefinite
            ? "Indefinite"
            : endDate
              ? new Date(endDate).toLocaleDateString()
              : "N/A"}
        </span>
      </div>
    </div>
  );
}
