/* eslint-disable @next/next/no-img-element */
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useMemo } from "react";
import { getInstagramStatus } from "@/utils/instagram";

interface InstagramStatusProps {
  instagramToken?: string | null;
  instagramTokenExpiry?: Date | null;
}

export default function InstagramStatus({
  instagramToken,
  instagramTokenExpiry,
}: InstagramStatusProps) {
  const status = useMemo(
    () => getInstagramStatus(instagramToken, instagramTokenExpiry),
    [instagramToken, instagramTokenExpiry],
  );

  return (
    <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
      <span className={`font-medium ${status.textColor}`}>
        {status.message}
      </span>
      {status.action && (
        <Link href="/api/auth/instagram">
          <Button
            variant={status.expired ? "destructive" : "default"}
            className="gap-2"
          >
            {status.buttonText}
            <img
              height="20"
              width="20"
              src="https://cdn.simpleicons.org/instagram/white"
              alt="Instagram"
            />
          </Button>
        </Link>
      )}
    </div>
  );
}
