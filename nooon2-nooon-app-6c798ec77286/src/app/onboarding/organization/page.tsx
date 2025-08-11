import React from "react";
import Image from "@/components/image";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";
import { newOrganizationAction } from "@/actions/organizationActions";
import { updateOnboardingStage } from "@/actions/onboardingActions";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ChevronRight } from "lucide-react";

export default function OrganizationOnboarding() {
  async function handleSubmit(formData: FormData) {
    "use server";
    // Create organization
    await newOrganizationAction({
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      isOnboarding: true,
    });
  }

  return (
    <div className="min-h-screen w-full bg-card p-12">
      <Image
        src="/1nooon-logo-white.png"
        fromPublicFolder
        className="mx-auto"
        width={140}
        height={25}
        alt="Nooon Life Logo"
      />
      <div className="mx-auto mt-9 max-w-[1320px] space-y-4 rounded-2xl bg-white px-4 py-16 md:px-24">
        <Card>
          <CardHeader>
            <CardTitle>Create new organization</CardTitle>
            <CardDescription className="text-balance leading-relaxed"></CardDescription>
          </CardHeader>
          <form action={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Organization Name
                </label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Scanding Hotels"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-medium">
                  Description
                </label>
                <Textarea id="description" name="description" required />
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button type="submit" className="gap-2 bg-primary">
                CREATE ORGANIZATION
                <ChevronRight />
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
