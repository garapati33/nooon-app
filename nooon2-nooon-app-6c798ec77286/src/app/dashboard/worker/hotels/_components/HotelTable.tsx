/* eslint-disable react/display-name */
"use client";

import { getHotels, updateHotelLimits } from "@/actions/workerActions";
import { countCampaignsForHotel } from "@/actions/campaign/hotelCampaignActions";
import { Button } from "@/components/ui/button";
import { useServerAction } from "zsa-react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useState, useEffect, useCallback, useMemo } from "react";
import { cn } from "@/lib/common/utils";
import { Infinity } from "lucide-react";

type Hotel = {
  id: string;
  name: string;
  customPlan: boolean;
  customCampaignLimit: number | null;
  customRoomLimit: number | null;
  customBenefitLimit: number | null;
  Subscription: {
    status: string;
    created: Date;
    price: {
      product: {
        name: string;
        metadata: any; // or JsonValue if you're using Prisma's type
      };
    };
  }[];
};

const getActiveSubscription = (
  subscriptions: Hotel["Subscription"] | undefined,
) => {
  if (!subscriptions || subscriptions.length === 0) return null;

  return subscriptions
    .filter((sub) => sub.status === "active" || sub.status === "trialing")
    .sort(
      (a, b) => new Date(b.created).getTime() - new Date(a.created).getTime(),
    )[0];
};

export default function HotelTable({
  hotels: initialHotels,
}: {
  hotels: Hotel[];
}) {
  const [hotels, setHotels] = useState(initialHotels);
  const [pendingChanges, setPendingChanges] = useState<Set<string>>(new Set());
  const { execute: executeUpdate, isPending } =
    useServerAction(updateHotelLimits);

  const handleChange = useCallback(
    (hotelId: string, updates: Partial<Hotel>) => {
      setHotels((prev) =>
        prev.map((hotel) =>
          hotel.id === hotelId
            ? {
                ...hotel,
                ...updates,
                // Ensure number fields are properly parsed
                customCampaignLimit:
                  "customCampaignLimit" in updates
                    ? Number(updates.customCampaignLimit) || 1
                    : hotel.customCampaignLimit,
                customRoomLimit:
                  "customRoomLimit" in updates
                    ? Number(updates.customRoomLimit) || 1
                    : hotel.customRoomLimit,
                customBenefitLimit:
                  "customBenefitLimit" in updates
                    ? Number(updates.customBenefitLimit) || 4
                    : hotel.customBenefitLimit,
              }
            : hotel,
        ),
      );
      setPendingChanges((prev) => new Set(prev).add(hotelId));
    },
    [],
  );

  const handleSave = async () => {
    if (pendingChanges.size === 0) return;

    try {
      const updates = Array.from(pendingChanges).map((id) => {
        const hotel = hotels.find((h) => h.id === id)!;
        return executeUpdate({
          hotelId: id,
          limits: {
            customPlan: !!hotel.customPlan, // Ensure boolean
            campaignLimit: Number(hotel.customCampaignLimit) || 1,
            roomLimit: Number(hotel.customRoomLimit) || 1,
            benefitLimit: Number(hotel.customBenefitLimit) || 4,
          },
        });
      });

      await Promise.all(updates);
      toast.success("Changes saved successfully!");
      setPendingChanges(new Set());
    } catch (error) {
      console.error(error);
      toast.error("Failed to save changes");
    }
  };

  // Memoize the renderLimitField function
  const renderLimitField = useMemo(
    () =>
      (
        hotel: Hotel,
        field: "campaign" | "room" | "benefit",
        stateField:
          | "customCampaignLimit"
          | "customRoomLimit"
          | "customBenefitLimit",
        defaultValue: number,
      ) => {
        const activeSubscription = getActiveSubscription(hotel.Subscription);
        const isUnlimited =
          activeSubscription?.price.product.metadata[field] === "unlimited";

        return isUnlimited ? (
          <div className="flex h-9 w-20 items-center justify-center rounded-md border bg-muted">
            <Infinity className="h-4 w-4 text-muted-foreground" />
          </div>
        ) : (
          <Input
            type="number"
            disabled={!hotel.customPlan || !!activeSubscription}
            value={hotel[stateField] || defaultValue}
            onChange={(e) =>
              handleChange(hotel.id, {
                [stateField]: parseInt(e.target.value) || 1,
              })
            }
            min={1}
            max={1500}
            className="w-20"
          />
        );
      },
    [handleChange],
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Hotels</CardTitle>
        <CardDescription>
          {pendingChanges.size > 0 && `${pendingChanges.size} unsaved changes`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hotel Name</TableHead>
              <TableHead>Subscription</TableHead>
              <TableHead>Custom Plan</TableHead>
              <TableHead>Campaign Limit</TableHead>
              <TableHead>Room Limit</TableHead>
              <TableHead>Benefit Limit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {hotels.map((hotel) => {
              const activeSubscription = getActiveSubscription(
                hotel.Subscription,
              );
              return (
                <TableRow key={hotel.id}>
                  <TableCell className="font-medium">{hotel.name}</TableCell>
                  <TableCell>
                    {activeSubscription ? (
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-medium">
                          {activeSubscription.price?.product?.name ||
                            "Unknown Plan"}
                        </span>
                        <span
                          className={cn(
                            "text-xs",
                            activeSubscription.status === "active"
                              ? "text-green-600"
                              : "text-yellow-600",
                          )}
                        >
                          {activeSubscription.status}
                        </span>
                      </div>
                    ) : (
                      <span className="flex flex-col text-sm text-muted-foreground">
                        No subscription
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={hotel.customPlan}
                      disabled={activeSubscription?.status === "active"}
                      onCheckedChange={(value) =>
                        handleChange(hotel.id, { customPlan: value })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    {renderLimitField(
                      hotel,
                      "campaign",
                      "customCampaignLimit",
                      1,
                    )}
                  </TableCell>
                  <TableCell>
                    {renderLimitField(hotel, "room", "customRoomLimit", 1)}
                  </TableCell>
                  <TableCell>
                    {renderLimitField(
                      hotel,
                      "benefit",
                      "customBenefitLimit",
                      4,
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={isPending || pendingChanges.size === 0}
        >
          Save Changes
        </Button>
      </CardFooter>
    </Card>
  );
}
