"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerAction } from "zsa-react";

import { Button } from "@/components/ui/button";
import { PlusIcon, LoaderCircle } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { addWorkerSchema } from "@/schemas/workerSchema";
import { addWorkerAction } from "@/actions/workerActions";

export function AddNewWorker() {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const form = useForm<z.infer<typeof addWorkerSchema>>({
    resolver: zodResolver(addWorkerSchema),
    defaultValues: {
      email: "",
    },
  });

  const { execute: executeAddWorker, isPending } = useServerAction(
    addWorkerAction,
    {
      onSuccess: () => {
        setIsOpen(false);
        form.reset();
        return toast.success("New worker added.");
      },
      onError: ({ err }) => {
        return toast.error(`Failed to invite worker. Reason: ${err.message}`);
      },
    },
  );

  const onSubmit = (values: z.infer<typeof addWorkerSchema>) => {
    return executeAddWorker({
      email: values.email,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="default"
          className="gap-2 bg-primary"
          onClick={() => setIsOpen(true)}
        >
          ADD NEW WORKER
          <PlusIcon size={20} color="white" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add worker</DialogTitle>
          <DialogDescription>Add new worker to Nooon</DialogDescription>
        </DialogHeader>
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
            </div>
            <div className="mt-4 flex flex-row justify-end">
              <Button
                type="submit"
                className="gap-2 bg-primary hover:bg-primary/80"
                disabled={isPending}
              >
                Invite
                {isPending ? (
                  <LoaderCircle
                    size={20}
                    color="white"
                    className="animate-spin"
                  />
                ) : (
                  <PlusIcon size={20} color="white" />
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
