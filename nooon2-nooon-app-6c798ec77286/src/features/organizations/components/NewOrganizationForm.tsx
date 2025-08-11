"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerAction } from "zsa-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { toast } from "sonner";
import { newOrganizationSchema } from "@/schemas/organizationSchema";
import { ChevronRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { cn } from "@/lib/common/utils";
import { Textarea } from "@/components/ui/textarea";
import { newOrganizationAction } from "@/actions/organizationActions";

type NewOrganizationFormProps = {
  isOnboarding?: boolean;
};

export function NewOrganizationForm(props: NewOrganizationFormProps) {
  const form = useForm<z.infer<typeof newOrganizationSchema>>({
    resolver: zodResolver(newOrganizationSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const { isPending, execute } = useServerAction(newOrganizationAction, {
    onSuccess: () => toast.success("Organization created successfully!"),
    onError: ({ err }) => {
      return toast.error(`Something went wrong. Reason: ${err.message}`);
    },
  });

  const onSubmit = async (values: z.infer<typeof newOrganizationSchema>) => {
    await execute({
      ...values,
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>Create new organization</CardTitle>
            <CardDescription className="text-balance leading-relaxed"></CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <FormField
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Organization Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Scanding Hotels" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="description"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="justify-end gap-2">
            <Link
              className={cn(buttonVariants({ variant: "outline" }))}
              href={"/dashboard/organizations"}
            >
              CANCEL
            </Link>
            <Button
              type="submit"
              disabled={isPending}
              className="gap-2 bg-primary"
            >
              CREATE ORGANIZATION
              <ChevronRight />
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
