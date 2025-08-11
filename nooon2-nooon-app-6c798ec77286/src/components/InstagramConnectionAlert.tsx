/* eslint-disable @next/next/no-img-element */
import { getCurrentInfluencer } from "@/actions/influencerActions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { getInstagramStatus } from "@/utils/instagram";
import { Button } from "./ui/button";

export async function InstagramConnectionAlert() {
  const [influencer] = await getCurrentInfluencer();
  if (!influencer) return null;

  const status = getInstagramStatus(
    influencer.instagramToken,
    influencer.instagramTokenExpiry,
  );
  if (!status.action) return null;

  return (
    <Alert variant="destructive" className="mb-3 sm:mb-4">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle className="text-sm sm:text-base">{status.message}</AlertTitle>
      <AlertDescription className="mt-3 flex flex-col gap-2 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
        <Link href="/api/auth/instagram">
          <Button
            variant={status.expired ? "destructive" : "default"}
            className="h-8 gap-2 text-xs sm:h-10 sm:text-sm"
            size="sm"
          >
            {status.buttonText}
            <img
              height="16"
              width="16"
              src="https://cdn.simpleicons.org/instagram/white"
              alt="Instagram"
              className="sm:h-5 sm:w-5"
            />
          </Button>
        </Link>
      </AlertDescription>
    </Alert>
  );
}
