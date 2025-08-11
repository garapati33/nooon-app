"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { changePasswordSchema } from "@/schemas/authSchema";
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
import { changePasswordAction } from "@/actions/authentication/change-password-action";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";

type Props = {
  closeModal: () => void;
};

export default function ChangePasswordForm({ closeModal }: Props) {
  const form = useForm<z.infer<typeof changePasswordSchema>>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      password: "",
      passwordAgain: "",
    },
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordAgain, setShowPasswordAgain] = useState(false);

  const { execute, isPending } = useServerAction(changePasswordAction, {
    onSuccess: () => {
      closeModal();
      return toast.success("Password changed!");
    },
    onError: () => {
      return toast.error("Failed to change password. Try again later.");
    },
  });

  const onSubmit = async (values: z.infer<typeof changePasswordSchema>) => {
    execute(values);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
      >
        <FormField
          name="password"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Input
                    {...field}
                    placeholder="New password"
                    type={showPassword ? "text" : "password"}
                  />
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
        <FormField
          name="passwordAgain"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Input
                    {...field}
                    placeholder="Repeat password"
                    type={showPasswordAgain ? "text" : "password"}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    className="absolute inset-y-0 right-0 text-gray-500 hover:bg-transparent"
                    onClick={() => setShowPasswordAgain(!showPasswordAgain)}
                  >
                    {showPasswordAgain ? (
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
          Change password
        </Button>
      </form>
    </Form>
  );
}
