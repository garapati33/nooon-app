"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { completeSignUpSchema } from "@/schemas/authSchema";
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
import { completeSignUpAction } from "@/actions/authentication/change-password-action";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";

type Props = {
  closeModal: () => void;
};

export default function CompleteSignUpForm({ closeModal }: Props) {
  const form = useForm<z.infer<typeof completeSignUpSchema>>({
    resolver: zodResolver(completeSignUpSchema),
    defaultValues: {
      name: "",
      password: "",
    },
  });

  const [showPassword, setShowPassword] = useState(false);

  const { execute, isPending } = useServerAction(completeSignUpAction, {
    onSuccess: () => {
      closeModal();
      return toast.success("You are now ready to use the app!");
    },
    onError: () => {
      return toast.error("Failed to save. Try again later.");
    },
  });

  const onSubmit = async (values: z.infer<typeof completeSignUpSchema>) => {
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
        <FormField
          name="password"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Input {...field} placeholder="Password" type="password" />
                  <Button
                    type="button"
                    variant="ghost"
                    className="absolute inset-y-0 right-0 text-gray-500 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOffIcon size={20} />
                    ) : (
                      <EyeIcon size={20} />
                    )}
                  </Button>
                </div>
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
          Start using the app
        </Button>
      </form>
    </Form>
  );
}
