"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Info } from "lucide-react";

// Dialog/modal version
export function StoryTakeoverInfoDialog({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>24h Story Takeover Campaign</DialogTitle>
          <DialogDescription>
            <div className="mt-2 space-y-6">
              {/* What is it? */}
              <div>
                <div className="mb-1 font-semibold text-primary">
                  What is it?
                </div>
                <div>
                  A 24h Story Takeover campaign allows a selected influencer to
                  &quot;take over&quot; your hotel&apos;s Instagram Stories for
                  a full day during their stay. The influencer will share
                  authentic, real-time content directly from your hotel&apos;s
                  account, giving their audience an inside look at the guest
                  experience.
                </div>
              </div>
              {/* How will it help your hotel? */}
              <div>
                <div className="mb-1 font-semibold text-primary">
                  How will it help your hotel?
                </div>
                <ul className="ml-6 mt-2 list-disc text-left text-sm">
                  <li>
                    <span className="font-medium">
                      Boosts Brand Visibility:
                    </span>{" "}
                    Reach new audiences by leveraging the influencer&apos;s
                    creativity and following.
                  </li>
                  <li>
                    <span className="font-medium">Drives Real Engagement:</span>{" "}
                    Authentic, in-the-moment content increases trust and
                    interaction.
                  </li>
                  <li>
                    <span className="font-medium">
                      Showcases Unique Experiences:
                    </span>{" "}
                    Highlight your hotel&apos;s best features and services in a
                    dynamic, engaging way.
                  </li>
                  <li>
                    <span className="font-medium">Generates Social Proof:</span>{" "}
                    Influencer endorsements build credibility and inspire future
                    bookings.
                  </li>
                </ul>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                You can coordinate Instagram access securely at check-in.
                <br />
                {/* <a href="#" className="text-primary underline">
                  See our guide for more details
                </a>
                . */}
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogClose asChild>
          <Button className="mt-4 w-full" variant="outline">
            Got it!
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

// Badge/label with info icon that opens the dialog
export function StoryTakeoverInfoBadge() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <span className="inline-flex items-center gap-1 rounded bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
        24h Story Takeover
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="ml-1 align-middle"
        >
          <Info className="h-4 w-4" />
        </button>
      </span>
      <StoryTakeoverInfoDialog open={open} setOpen={setOpen} />
    </>
  );
}
