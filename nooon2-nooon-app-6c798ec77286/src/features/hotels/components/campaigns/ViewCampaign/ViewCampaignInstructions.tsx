"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Campaign, UserType } from "@prisma/client";
import {
  CheckCircle2,
  XCircle,
  AtSign,
  Hash,
  Sparkles,
  Link2,
} from "lucide-react";
import { toast } from "sonner";

type ViewCampaignInstructionsProps = {
  campaign: Campaign;
  userType?: UserType;
};
type PostingGuidelines = {
  hashtags?: string;
  accountsToTag?: string;
}

export function ViewCampaignInstructions(props: ViewCampaignInstructionsProps) {
  const { campaign, userType } = props;

  const guidelines = campaign.postingGuidelines as PostingGuidelines;

  function renderCopyablePills(
    tags: string,
    prefix: '#' | '@' = '#'
  ): JSX.Element[] {
    return String(tags)
      .split(',')
      .map((tag, i) => {
        const trimmed = tag.trim();
        const fullTag = `${prefix}${trimmed}`;

        return (
          <span
            key={`${prefix}-${i}`}
            onClick={() => {
              if (typeof window !== 'undefined' && navigator?.clipboard) {
                navigator.clipboard
                  .writeText(fullTag)
                  .catch((err) => console.error('Clipboard error:', err));
                toast.success(`Copied ${fullTag} to clipboard!`);
              }
            }}
            title="Click to copy"
            className="cursor-pointer select-none rounded-full bg-blue-100 px-3 py-1 text-xs 
            text-blue-800 transition-all hover:bg-blue-200 hover:text-blue-900 mr-1 mb-1 inline-block"
          >
            {fullTag}
          </span>
        );
      });
  }

  return (
    <Card className="flex-1">
      <CardHeader>
        <CardTitle>Content guidelines</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Left Column */}
          <div className="flex h-full flex-col gap-4 rounded-lg border bg-white p-4 shadow">
            <div>
              <h3 className="mb-1 font-medium">Content type</h3>
              <div className="rounded bg-gray-100 p-2">
                {campaign.contentType}
              </div>
            </div>
            {campaign.instagram_story_url && (
              <div>
                <h3 className="mb-1 font-medium">Booking Link</h3>
                <div className="rounded bg-gray-100 p-2 text-sm">
                  <a
                    href={campaign.instagram_story_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {campaign.instagram_story_url}
                  </a>
                </div>
              </div>
            )}
            {campaign.hotelContactEmail && (
              <div>
                <h3 className="mb-1 font-medium">
                  Contact Email for Influencer
                </h3>
                <div className="rounded bg-gray-100 p-2 text-sm">
                  <a
                    href={`mailto:${campaign.hotelContactEmail}`}
                    className="break-all text-blue-600 hover:underline"
                  >
                    {campaign.hotelContactEmail}
                  </a>
                  <div className="mt-1 text-xs text-gray-500">
                    Use this email if you have any questions about the campaign.
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Middle Column */}
          <div className="flex h-full flex-col gap-4 rounded-lg border bg-white p-4 shadow">
            <h3 className="mb-1 font-medium">Inspiration</h3>
            <div className="flex h-full min-h-[120px] items-center rounded bg-gray-100 p-2">
              {campaign.inspiration_urls &&
                campaign.inspiration_urls.length > 0 ? (
                <div className="w-full space-y-2">
                  {campaign.inspiration_urls.map((url, index) => (
                    <div key={index} className="pb-3">
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all text-sm text-blue-600 hover:underline"
                      >
                        {url}
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <span>No inspiration links provided</span>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="flex h-full flex-col gap-4 rounded-lg border bg-white p-4 shadow">
            <h3 className="mb-1 font-medium">
              {userType === "INFLUENCER"
                ? "Instructions for Influencers"
                : "Instructions for Nooon"}
            </h3>
            <div className="flex-1 overflow-auto break-words rounded bg-gray-100 p-2">
              <p className="whitespace-pre-line break-all text-sm">
                {userType === "INFLUENCER"
                  ? campaign.instructions_influencer
                  : campaign.instructions_nooon}
              </p>
            </div>
            {userType !== "INFLUENCER" && (
              <>
                <h3 className="mt-4 font-medium">
                  Instructions for Influencers
                </h3>
                <div className="flex-1 overflow-auto break-words rounded bg-gray-100 p-2">
                  <p className="whitespace-pre-line break-words text-sm">
                    {campaign.instructions_influencer}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Nooon Instructions - Only visible for non-influencers */}
        {/* Posting Guidelines Section */}
        {(campaign as any)?.postingGuidelines && (
          <div className="mt-8">
            <div className="rounded-xl border bg-gray-50 p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <h3 className="text-xl font-bold">Posting Guidelines</h3>
              </div>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {/* Left: What to do */}
                <div className="space-y-6">
                  {(campaign as any).postingGuidelines.accountsToTag && (
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <AtSign className="h-4 w-4" />
                        <span className="font-semibold">Accounts to tag</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {renderCopyablePills(guidelines.accountsToTag ?? '', '@')}
                      </div>
                    </div>
                  )}
                  {(campaign as any).postingGuidelines.dos && (
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        <span className="font-semibold">Do&apos;s</span>
                      </div>
                      <ul className="ml-6 list-disc whitespace-pre-line text-sm text-gray-800">
                        {String((campaign as any).postingGuidelines.dos)
                          .split("\n")
                          .filter((item) => item.trim() !== "")
                          .map((doItem, i) => (
                            <li className="break-all" key={i}>
                              {doItem}
                            </li>
                          ))}
                      </ul>
                    </div>
                  )}
                  {(campaign as any).postingGuidelines.tone && (
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        <span className="font-semibold">Tone & Style</span>
                      </div>
                      <span className="inline-block rounded-full bg-blue-50 px-2 py-0.5 text-xs capitalize text-blue-700">
                        {(campaign as any).postingGuidelines.tone}
                      </span>
                    </div>
                  )}
                </div>
                {/* Right: What to avoid */}
                <div className="space-y-6">
                  {(campaign as any).postingGuidelines.hashtags && (
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <Hash className="h-4 w-4" />
                        <span className="font-semibold">Hashtags to use</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {renderCopyablePills(guidelines.hashtags ?? '', '#')}
                      </div>
                    </div>
                  )}
                  {(campaign as any).postingGuidelines.donts && (
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <XCircle className="h-4 w-4" />
                        <span className="font-semibold">Don&apos;ts</span>
                      </div>
                      <ul className="ml-6 list-disc whitespace-pre-line text-sm text-gray-800">
                        {String((campaign as any).postingGuidelines.donts)
                          .split("\n")
                          .filter((item) => item.trim() !== "")
                          .map((dontItem, i) => (
                            <li className="break-all" key={i}>
                              {dontItem}
                            </li>
                          ))}
                      </ul>
                    </div>
                  )}
                  {(campaign as any).postingGuidelines.examplePost && (
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <Link2 className="h-4 w-4" />
                        <span className="font-semibold">Example Post</span>
                      </div>
                      <a
                        href={(campaign as any).postingGuidelines.examplePost}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline"
                      >
                        {(campaign as any).postingGuidelines.examplePost}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
