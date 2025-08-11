"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { changeNameSchema } from "@/schemas/authSchema";
import { z } from "zod";
import { useServerAction } from "zsa-react";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { changeNameAction } from "@/actions/authentication/change-password-action";

type Props = {
  name?: string;
  closeModal: () => void;
};

export default function ChangeNameForm({ closeModal, name }: Props) {
  const form = useForm<z.infer<typeof changeNameSchema>>({
    resolver: zodResolver(changeNameSchema),
    defaultValues: {
      name: name || "",
    },
  });

  const { execute, isPending } = useServerAction(changeNameAction, {
    onSuccess: () => {
      closeModal();
      return toast.success("Name changed!");
    },
    onError: () => {
      return toast.error("Failed to change name. Try again later.");
    },
  });

  const onSubmit = async (values: z.infer<typeof changeNameSchema>) => {
    execute(values);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
      >
        <FormField
          name="name"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input {...field} placeholder="Name" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          className="w-full rounded-md bg-primary"
          disabled={isPending}
        >
          Save
        </Button>
      </form>
    </Form>
  );
}
