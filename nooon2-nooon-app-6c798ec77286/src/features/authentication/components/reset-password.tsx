"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema } from "@/schemas/authSchema";
import { z } from "zod";
import { resetPasswordAction } from "../../../actions/authentication/reset-password-action";
import { useServerAction } from "zsa-react";

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";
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

export function ResetPassword() {
  const form = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const { execute, isPending } = useServerAction(resetPasswordAction, {
    onSuccess: () => {
      return toast.success(
        "Follow the instructions sent to your email to reset your password.",
      );
    },
  });

  const onSubmit = async (values: z.infer<typeof resetPasswordSchema>) => {
    execute(values);
  };

  return (
    <div className="mt-4 flex justify-center">
      <Dialog>
        <DialogTrigger>
          <p className="ml-1 font-medium text-secondary underline">
            Forgot password?
          </p>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Reset password</DialogTitle>
            <DialogDescription>
              Enter you email and we will send you a link to reset your password
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <FormField
                name="email"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input {...field} placeholder="Email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="mt-4 w-full"
                variant={"secondary"}
                disabled={isPending}
              >
                Send link
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
