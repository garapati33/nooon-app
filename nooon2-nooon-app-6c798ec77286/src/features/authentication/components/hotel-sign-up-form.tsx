"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerAction } from "zsa-react";
import { authSchema } from "@/schemas/authSchema";
import { signUpAction } from "../../../actions/authentication/sign-up-action";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { UserType } from "@prisma/client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

export function HotelSignUpForm() {
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof authSchema>>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: "",
      password: "",
      userType: UserType.ORGANIZATION_USER,
    },
  });

  const { isPending, execute } = useServerAction(signUpAction);

  const onSubmit = async (values: z.infer<typeof authSchema>) => {
    await execute({
      email: values.email,
      password: values.password,
      userType: UserType.ORGANIZATION_USER,
    });
  };

  return (
    <Form {...form}>
      <div className="text-center">
        <h2 className="mb-4 text-3xl font-bold text-secondary md:text-5xl">
          Partner with Nooon & Elevate Your Hotel’s Reach!
        </h2>
        <p className="text-lg text-muted-foreground md:text-xl">
          Connect with top influencers and showcase your hotel to the world like
          never before.
        </p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-12 space-y-6">
        <FormField
          name="email"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  placeholder="Enter your email"
                  className="border-secondary/20 px-4 text-lg shadow-sm"
                  {...field}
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

        <div className="flex flex-col space-y-4 pt-6">
          <Label className="text-lg font-medium text-secondary">
            Terms & Privacy Agreement
          </Label>
          <div className="flex items-start gap-3">
            <Checkbox
              onClick={() => setAcceptedTerms((prev) => !prev)}
              checked={acceptedTerms}
              className="mt-1"
            />
            <p className="text-muted-foreground">
              I agree to the
              <Link
                href="https://nooon.life/terms-and-conditions/"
                className="ml-1 font-medium text-secondary underline"
                target="_blank"
              >
                Terms of Service
              </Link>
              and
              <Link
                href="https://nooon.life/privacy-policy/"
                className="ml-1 font-medium text-secondary underline"
                target="_blank"
              >
                Privacy Policy
              </Link>
            </p>
          </div>
        </div>

        <div className="flex justify-center">
          <Button
            type="submit"
            className="w-full text-lg"
            disabled={isPending || !acceptedTerms}
            variant={"secondary"}
          >
            {isPending ? "Creating account..." : "Sign up now"}
          </Button>
        </div>
        <p className="pt-4 text-center text-muted-foreground">
          Already a member?
          <Link href="/" className="ml-1 font-medium text-secondary underline">
            Sign in here
          </Link>
        </p>

        <div>
          <p className="pt-4 text-center text-muted-foreground">Not a Hotel?</p>
          <div className="flex justify-center pt-4">
            <Button className="flex flex-row gap-2 border-none px-4 text-lg">
              <Link href="/sign-up">Join nooon as an Influencer</Link>
              <ArrowRight />
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
