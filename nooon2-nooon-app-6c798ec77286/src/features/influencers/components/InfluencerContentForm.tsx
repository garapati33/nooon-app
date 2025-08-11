"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { influencerContentSchema } from "@/schemas/influencerContentSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { InstaContentType } from "@prisma/client";
import { useServerAction } from "zsa-react";
import { updateContentUrls } from "@/actions/campaign/influencerCampaignActions";
import { toast } from "sonner";
import startCase from "lodash.startcase";
import { ContentLeasingBanner } from "@/components/influencer/ContentLeasingBanner";

type Props = {
  dealId: string;
  initialData: z.infer<typeof influencerContentSchema>;
};

export function InfluencerContentForm({ dealId, initialData }: Props) {
  const form = useForm<z.infer<typeof influencerContentSchema>>({
    resolver: zodResolver(influencerContentSchema),
    defaultValues: {
      contents: initialData.contents,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "contents", // This corresponds to the array in your schema
  });

  const { execute, isPending } = useServerAction(updateContentUrls, {
    onSuccess: () => {
      return toast.success("Successfully saved");
    },
    onError: (error) => {
      console.log("error", error);
      return toast.error("Failed to save");
    },
  });

  const onSubmit = async (values: z.infer<typeof influencerContentSchema>) => {
    execute({ data: values, dealId: dealId });
  };

  return (
    <div className="space-y-4">
      {/* Content Leasing Promotion */}
      <ContentLeasingBanner variant="inline" />

      <Card className="col-span-2">
        <CardHeader>
          <CardTitle>Content</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            Add the content URLs. Pro tip: High-quality content can also earn
            you passive income through our content licensing program!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-12">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
              autoComplete="off"
            >
              {fields.map((field, index) => (
                <div key={field.id} className="flex flex-row gap-4">
                  <FormField
                    name={`contents.${index}.url`}
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            placeholder="Content URL"
                            {...field}
                            className="w-full rounded-none border-none bg-gray-100"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    name={`contents.${index}.type`}
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Content type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectGroup>
                              {Object.keys(InstaContentType).map((item) => (
                                <SelectItem value={item} key={item}>
                                  {startCase(item)}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => remove(index)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                onClick={() => append({ url: "", type: undefined } as any)}
              >
                {fields.length === 0 ? "Add" : "Add Another"}
              </Button>
              <div className="flex justify-center">
                <Button
                  type="submit"
                  className="rounded-full bg-[#EF7045] px-12"
                  disabled={isPending}
                >
                  {isPending ? "Saving..." : "Save"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
