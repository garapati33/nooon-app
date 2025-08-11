"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerAction } from "zsa-react";
import { benefitFormSchema } from "@/schemas/benefitSchema";
import {
  editBenefitAction,
  newBenefitAction,
} from "@/actions/hotel/hotelBenefitActions";
import { ChevronRight } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Benefit, Currencies } from "@prisma/client";
import AddBenefitInformation from "./AddBenefitInformation";
import { ImageUpload } from "@/components/ImageUpload/client";
import Link from "next/link";
import { cn } from "@/lib/common/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { redirect, useSearchParams, useRouter } from "next/navigation";

const currencies = Object.values(Currencies);

type BenefitFormProps = {
  hotelId: string;
  benefit?: Benefit;
};

export default function BenefitForm(props: BenefitFormProps) {
  const { benefit, hotelId } = props;
  const searchParams = useSearchParams();
  const isOnboarding = searchParams?.get("isOnboarding") === "true";
  const [image, setImage] = useState<string | null>(benefit?.imageUrl || null);
  const [defaultImage, setDefaultImage] = useState<string | null>(null);
  const router = useRouter();

  const isEditing = !!benefit?.id;

  const form = useForm<z.infer<typeof benefitFormSchema>>({
    resolver: zodResolver(benefitFormSchema),
    defaultValues: {
      name: benefit?.name ?? "",
      description: benefit?.description ?? "",
      price: benefit?.price ?? 0,
      currency: benefit?.currency ?? Currencies.EUR,
    },
  });

  const { execute: executeNewBenefit, isPending: isPendingNewBenefit } =
    useServerAction(newBenefitAction, {
      onSuccess: () => {
        return toast.success("Successfully created a new benefit.");
      },
      onError: ({ err }) => {
        return toast.error(
          `Failed to create a new benefit. Reason: ${err.message}`,
        );
      },
    });

  const { execute: executeEditBenefit, isPending: isPendingEditBenefit } =
    useServerAction(editBenefitAction, {
      onSuccess: () => {
        return toast.success("Successfully edited benefit.");
      },
      onError: ({ err }) => {
        return toast.error(`Failed to edit benefit. Reason: ${err.message}`);
      },
    });

  const setPredefinedBenefit = (values: {
    img: string;
    label: string;
    description: string;
    price: number;
  }) => {
    form.setValue("name", values.label);
    form.setValue("description", values.description);
    form.setValue("price", values.price);
    setImage(values.img);
    setDefaultImage(values.img);
  };

  const onChangeFiles = (files: string[]) => {
    if (files.length > 0) {
      setImage(files[0]);
    } else {
      setImage(null);
    }
  };

  const onSubmit = async (values: z.infer<typeof benefitFormSchema>) => {
    if (isEditing) {
      return await executeEditBenefit({
        ...values,
        id: benefit.id,
        imageUrl: image || "",
        hotelId: hotelId,
      });
    }

    await executeNewBenefit({
      ...values,
      imageUrl: image || "",
      hotelId,
    });

    if (isOnboarding) {
      router.push(`/onboarding`);
    } else {
      router.push(`/dashboard/hotel/${hotelId}/benefits`);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>
              {isEditing ? "Edit benefit" : "Add new benefit?"}
            </CardTitle>
            <CardDescription className="text-balance leading-relaxed">
              Breakfast, fine dinner, massage, spa entrance, free room snacks
              and other additional paid amenities that make your hotel stay
              unique.
            </CardDescription>
          </CardHeader>
        </Card>
        {!isEditing && (
          <AddBenefitInformation
            setPredefinedBenefit={setPredefinedBenefit}
            isEditing={isEditing}
          />
        )}
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex max-w-4xl flex-wrap items-center gap-8">
              <div className="flex-1 space-y-2">
                <FormField
                  name="name"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Benefits title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="description"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Short description" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-2">
                  <FormField
                    name="price"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Price</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Price" type="number" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    name="currency"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Currency</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="w-32">
                              <SelectValue placeholder="Currency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectGroup>
                              {currencies.map((currency) => (
                                <SelectItem value={currency} key={currency}>
                                  {currency.toUpperCase()}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <ImageUpload
                folder={`hotel_${hotelId}/benefits`}
                maxFiles={1}
                onChange={onChangeFiles}
                variant="small"
                initialFiles={image}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Link
              className={cn(buttonVariants({ variant: "ghost" }), "ml-auto")}
              href={
                isOnboarding
                  ? `/onboarding`
                  : `/dashboard/hotel/${props.hotelId}/benefits  `
              }
            >
              CANCEL
            </Link>
            <Button
              type="submit"
              className="ml-2 gap-2 bg-primary"
              disabled={isPendingEditBenefit || isPendingNewBenefit}
            >
              {isPendingEditBenefit
                ? "SAVING..."
                : isEditing
                  ? "SAVE"
                  : isPendingNewBenefit
                    ? "ADDING NEW..."
                    : "ADD NEW"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
