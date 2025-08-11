import { UserType } from "@prisma/client";
import { z } from "zod";

export const authSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters." }),
  userType: z.custom<UserType>().optional(),
});

export const resetPasswordSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
});

export const changePasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters." }),
    passwordAgain: z.string(),
  })
  .refine((data) => data.password === data.passwordAgain, {
    message: "Passwords don't match",
    path: ["passwordAgain"],
  });

export const changeNameSchema = z.object({
  name: z.string().min(1, { message: "Name must be at least 1 characters." }),
});

export const completeSignUpSchema = z.object({
  name: z.string().min(1, { message: "Name must be at least 1 characters." }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters." }),
});
