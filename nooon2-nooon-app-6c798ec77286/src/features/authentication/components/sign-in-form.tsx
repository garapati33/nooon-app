"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerAction } from "zsa-react";
import { authSchema } from "@/schemas/authSchema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ResetPassword } from "./reset-password";
import { toast } from "sonner";
import { signInAction } from "@/actions/authentication/sign-in-action";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";

type SignInFormProps = {};

export function SignInForm(props: SignInFormProps) {
  const form = useForm<z.infer<typeof authSchema>>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const [showPassword, setShowPassword] = useState(false);

  const { isPending, execute, data } = useServerAction(signInAction, {
    onError: () => {
      return toast.error("Log in failed.");
    },
  });

  const onSubmit = async (values: z.infer<typeof authSchema>) => {
    const response = await execute({
      email: values.email,
      password: values.password,
    });
  };

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4"
          autoComplete="off"
          id="sign-in-form"
        >
          <FormField
            name="email"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    placeholder="Enter your email"
                    autoComplete="nope"
                    {...field}
                    className="border-secondary/20 px-4 text-lg shadow-sm"
                  />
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
                    <Input
                      placeholder="Your password"
                      type={showPassword ? "text" : "password"}
                      {...field}
                      className="border-secondary/20 px-4 text-lg shadow-sm"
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
          <div className="flex justify-center pt-4">
            <Button
              type="submit"
              disabled={isPending}
              className="w-full text-lg"
              variant={"secondary"}
            >
              {isPending ? "Logging in..." : "Login"}
            </Button>
          </div>
        </form>
      </Form>
      <ResetPassword />
      {/* SOCIALS LOGIN / SIGNUP 
      <div className="space-y-4">
        <p className="mt-6 text-center font-light text-muted-foreground">
          OR CONTINUE WITH
        </p>
        TODO: Style these correctly, with Logos
        <div className="flex flex-col space-y-2">
          <Button className="rounded-full border bg-white text-black">
            Google
          </Button>
          <Button className="rounded-full border bg-white text-black">
            Facebook
          </Button>
        </div>
      </div>
      */}
    </>
  );
}
