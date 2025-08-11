/* eslint-disable @next/next/no-img-element */
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Image from "@/components/image";
import { useFormContext, useFieldArray } from "react-hook-form";
import { HotelRoom, Benefit, ContentType } from "@prisma/client";
import { cn } from "@/lib/common/utils";
import { MinusIcon, PlusIcon, Info } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
  FormLabel,
} from "@/components/ui/form";
import { getCurrencySymbol } from "@/lib/common/getCurrencySymbol";
import { hotelCampaignSchema } from "@/schemas/hotelCampaignSchema";
import { z } from "zod";
import { useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import React from "react";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";

type Props = {
  rooms: HotelRoom[];
  benefits: Benefit[];
  hasDeal?: boolean;
};

export function CampaignRoomAndBenefitsSection({
  rooms,
  benefits,
  hasDeal,
}: Props) {
  const form = useFormContext<z.infer<typeof hotelCampaignSchema>>();
  const searchParams = useSearchParams();
  const isOnboarding = searchParams?.get("isOnboarding") === "true";

  const { fields, update } = useFieldArray({
    control: form.control,
    name: "benefits",
    keyName: "internalId",
  });

  return (
    
      <div
        className={cn("mt-10 w-full rounded-lg border bg-white p-6 shadow-sm")}
      >
        <div className="mb-4 text-center">
          <h2 className="mb-4 text-xl font-semibold">
            Choose what rooms and benefits you would like to give away
          </h2>

          <p className="mx-auto max-w-2xl text-gray-600">
            Benefits are experiences such as dinners, spa visits, and massages
            that you offer to influencers, allowing them to create content
            around these perks and boost your brand&apos;s awareness and sales.
          </p>
        </div>

        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-2 gap-16">
            {/* Left Column: Room Section */}
            <div className="space-y-6">
              <div className="flex justify-center">
                <div className="relative w-[380px] rounded-lg border border-gray-200">
                  <div className="h-[310px] w-full">
                    {form.watch("hotelRoomId") ? (
                      <Image
                        fill
                        src={
                          rooms.find((r) => r.id === form.watch("hotelRoomId"))
                            ?.imageUrl[0] ?? ""
                        }
                        alt="Selected room"
                        className="rounded-t-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center rounded-t-lg bg-gray-100">
                        <p className="text-sm text-gray-500">
                          Select a room to see preview
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="p-4 text-center">
                    <Select
                      onValueChange={(value) =>
                        form.setValue("hotelRoomId", value)
                      }
                      value={form.watch("hotelRoomId") || ""}
                    >
                      <SelectTrigger className="w-full border-0 bg-transparent p-0 font-bold focus:ring-0">
                        <SelectValue placeholder="Select a room" />
                      </SelectTrigger>
                      <SelectContent>
                        {rooms.map((room) => (
                          <SelectItem
                            key={room.id}
                            value={room.id}
                            className="text-center font-bold"
                          >
                            {room.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              
            </div>

            {/* Right Column: Benefits Section */}
            <div className="h-full overflow-y-auto pr-4">
              <div className="grid grid-cols-2 gap-4">
                {fields.map(
                  (field: Benefit & { internalId: string }, index) => (
                    <div
                      key={field.internalId}
                      className="relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-gray-100 p-4"
                    >
                      <div className="relative size-24">
                        <Image
                          fill
                          src={field.imageUrl as string}
                          alt={field.name}
                          className="rounded-full object-cover"
                        />
                      </div>
                      <div className="text-center">
                        <p className="text-base font-semibold">{field.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {getCurrencySymbol(field.currency)}
                          {field.price}
                        </p>
                      </div>
                      <FormField
                        control={form.control}
                        name={`benefits.${index}.amount`}
                        render={({ field: { value, onChange } }) => (
                          <FormItem>
                            <FormControl>
                              <div className="flex items-center justify-center gap-3 text-base">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    update(index, {
                                      ...field,
                                      amount: Math.max(0, value - 1),
                                    })
                                  }
                                  type="button"
                                >
                                  <MinusIcon className="h-4 w-4" />
                                </Button>
                                <div className="min-w-6 text-center">
                                  {value}
                                </div>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    update(index, {
                                      ...field,
                                      amount: value + 1,
                                    })
                                  }
                                  type="button"
                                >
                                  <PlusIcon className="h-4 w-4" />
                                </Button>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}
