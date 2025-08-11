import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { hotelCampaignSchema } from "@/schemas/hotelCampaignSchema";
import { useFieldArray, useFormContext } from "react-hook-form";
import { z } from "zod";
import { cn } from "@/lib/common/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Image from "@/components/image";
import { getCurrencySymbol } from "@/lib/common/getCurrencySymbol";
import { Button } from "@/components/ui/button";
import { MinusIcon, PlusIcon } from "lucide-react";

export function CampaignBenefitsFormSection() {
  const form = useFormContext<z.infer<typeof hotelCampaignSchema>>();

  const { fields, update } = useFieldArray({
    control: form.control,
    name: "benefits",
    keyName: "internalId", // otherwise react-hook-form overrides our benefits "id"
  });

  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle>Additional Benefits</CardTitle>
        <CardDescription>
          Add benefits you&apos;ve previously added to your hotel that you want
          influencer to showcase and enjoy.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-4">
        {fields.map((field, index) => (
          <div
            key={field.internalId}
            className={cn(
              "relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg p-4",
            )}
          >
            <div className="relative size-32">
              <Image
                alt={field.name}
                src={field.imageUrl as string}
                fill
                className="rounded-full object-cover"
              />
            </div>
            <div>
              <p className="font-semibold">{field.name}</p>
              <p className="text-center font-medium">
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
                    <div className="flex items-center justify-center gap-4 font-bold">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() =>
                          update(index, {
                            ...field,
                            amount: Math.max(0, value - 1),
                          })
                        }
                        type="button"
                      >
                        <MinusIcon />
                      </Button>
                      <div>{value}</div>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() =>
                          update(index, { ...field, amount: value + 1 })
                        }
                        type="button"
                      >
                        <PlusIcon />
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
