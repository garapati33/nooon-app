"use client";

import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { hotelRoomSchema } from "@/schemas/hotelRoomSchema";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useServerAction } from "zsa-react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/common/utils";
import { Currencies, HotelRoom, RoomAmenities } from "@prisma/client";
import { ImageUpload } from "@/components/ImageUpload/client";
import {
  editHotelRoomAction,
  newHotelRoomAction,
} from "@/actions/hotel/hotelRoomActions";
import { hotelAmenities } from "../../utils/hotelAmenities";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";

type HotelRoomFormProps = {
  hotelId: string;
  room?: HotelRoom | null;
  isOnboarding?: boolean;
};

export function HotelRoomForm(props: HotelRoomFormProps) {
  const [images, setImages] = useState<string[]>(props.room?.imageUrl || []);
  const { room } = props;
  const isEditing = !!room?.id;
  const router = useRouter();

  const form = useForm<z.infer<typeof hotelRoomSchema>>({
    resolver: zodResolver(hotelRoomSchema),
    defaultValues: {
      name: room?.name ?? "",
      pricePerNight: room?.pricePerNight ?? 0,
      currency: room?.currency ?? Currencies.EUR,
      description: room?.description ?? "",
      ameneties: room?.ameneties ?? [],
      isOnboarding: props.isOnboarding,
    },
  });

  const { execute: executeNewHotelRoom, isPending: isPendingNewHotelRoom } =
    useServerAction(newHotelRoomAction, {
      onSuccess: () => {
        if (props.isOnboarding) {
          router.push("/onboarding");
        } else {
          router.push(`/dashboard/hotel/${props.hotelId}/rooms`);
        }
        toast.success("Successfully created a new hotel room.");
      },
      onError: ({ err }) => {
        toast.error(
          `Failed to create a new hotel room. Reason: ${err.message}`,
        );
      },
    });

  const { execute: executeEditHotelRoom, isPending: isPendingEditHotelRoom } =
    useServerAction(editHotelRoomAction, {
      onSuccess: () => {
        return toast.success("Successfully edited hotel room.");
      },
      onError: ({ err }) => {
        return toast.error(`Failed to edit hotel room. Reason: ${err.message}`);
      },
    });

  const onSubmit = async (values: z.infer<typeof hotelRoomSchema>) => {
    if (isEditing) {
      return await executeEditHotelRoom({
        ...values,
        hotelId: props.hotelId,
        roomId: room.id,
        imageUrl: images || [],
      });
    }
    return await executeNewHotelRoom({
      ...values,
      hotelId: props.hotelId,
      imageUrl: images || [],
      isOnboarding: props.isOnboarding,
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>{isEditing ? "Edit Room" : "Add New Room"}</CardTitle>
            <CardDescription className="text-balance leading-relaxed">
              {isEditing ? (
                <>
                  Edit information about the room type you create campaigns for.
                  This tells the influencer what kind of room they will be
                  staying at.
                </>
              ) : (
                <>
                  Fill in information about the room type you want to create
                  campaigns for. This tells the influencer what kind of room
                  they will be staying at.
                </>
              )}
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-4">
                <FormField
                  name="name"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Example: Premium Suite"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-2">
                  <FormField
                    name="pricePerNight"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem className="flex flex-1 flex-col">
                        <FormLabel>Price per night</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Price for night"
                            type="number"
                          />
                        </FormControl>
                        <FormDescription></FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    name="currency"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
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
                              {Object.values(Currencies).map((currency) => (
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
                <FormField
                  name="description"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Room Description</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Short description about the room"
                        />
                      </FormControl>
                      <FormDescription></FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex-1 rounded-md">
                <ImageUpload
                  variant="large"
                  folder={`hotel_${props.hotelId}/rooms`}
                  maxFiles={10}
                  onChange={setImages}
                  initialFiles={
                    room?.imageUrl && room.imageUrl.length > 0
                      ? room.imageUrl
                      : undefined
                  }
                  className="h-full pb-2"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Room Ameneties</CardTitle>
          </CardHeader>
          <CardContent>
            <FormField
              name="ameneties"
              control={form.control}
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(hotelAmenities).map(([key, value]) => (
                      <Button
                        key={key}
                        type="button"
                        variant="outline"
                        className={cn(
                          "rounded-full font-normal",
                          field.value.includes(
                            key as keyof typeof RoomAmenities,
                          ) && "bg-card text-white",
                        )}
                        onClick={() => {
                          if (
                            field.value.includes(
                              key as keyof typeof RoomAmenities,
                            )
                          ) {
                            const filtered = field.value.filter(
                              (item) => item !== key,
                            );
                            field.onChange(filtered);
                          } else {
                            field.onChange([...field.value, key]);
                          }
                        }}
                      >
                        {value}
                      </Button>
                    ))}
                  </div>
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="gap-2">
            <Link
              className={cn(buttonVariants({ variant: "outline" }), "ml-auto")}
              href={`/dashboard/hotel/${props.hotelId}/rooms`}
            >
              CANCEL
            </Link>
            <Button
              className="gap-2 bg-primary"
              type="submit"
              disabled={isPendingNewHotelRoom || isPendingEditHotelRoom}
            >
              {isPendingEditHotelRoom
                ? "SAVING..."
                : isEditing
                  ? "SAVE"
                  : isPendingNewHotelRoom
                    ? "ADDING NEW ROOM..."
                    : "ADD NEW ROOM"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
