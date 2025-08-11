"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerAction } from "zsa-react";
import { MembershipRole } from "@prisma/client";
import { addOrganizationMembershipSchema } from "@/schemas/organizationMembershipSchema";
import { addOrganizationMemberAction } from "@/actions/organizationMembershipActions";

import { Button } from "@/components/ui/button";
import { PlusIcon, LoaderCircle } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type NewOrganizationMemberFormProps = {
  organizationId: string;
  disabled: boolean;
};

export function NewOrganizationMemberForm(
  props: NewOrganizationMemberFormProps,
) {
  const { disabled, organizationId } = props;

  const form = useForm<z.infer<typeof addOrganizationMembershipSchema>>({
    resolver: zodResolver(addOrganizationMembershipSchema),
    defaultValues: {
      email: "",
      role: undefined,
    },
  });

  const { execute: executeAddMembership, isPending } = useServerAction(
    addOrganizationMemberAction,
    {
      onSuccess: () => {
        form.reset();
        return toast.success("New user added.");
      },
      onError: ({ err }) => {
        return toast.error(`Failed to invite user. Reason: ${err.message}`);
      },
    },
  );

  const onSubmit = (
    values: z.infer<typeof addOrganizationMembershipSchema>,
  ) => {
    if (disabled) return;
    return executeAddMembership({
      ...values,
      organizationId,
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex-1 space-y-4">
          <FormField
            name="email"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <Label>Email</Label>
                <FormControl>
                  <Input {...field} placeholder="Email" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="role"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <Label>Role</Label>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value={MembershipRole.ADMIN}>
                        Admin
                      </SelectItem>
                      <SelectItem value={MembershipRole.MEMBER}>
                        Member
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="mt-4 flex flex-row justify-end">
          <Button
            type="submit"
            className="gap-2"
            disabled={isPending || disabled}
          >
            Invite user
            {isPending ? (
              <LoaderCircle size={20} color="white" className="animate-spin" />
            ) : (
              <PlusIcon size={20} color="white" />
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
