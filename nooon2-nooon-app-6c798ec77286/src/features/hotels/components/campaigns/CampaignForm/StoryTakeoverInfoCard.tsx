import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CircleFadingPlus } from "lucide-react";

export function StoryTakeoverInfoCard() {
  return (
    <Card className="mb-6 border-blue-400 bg-blue-50">
      <CardHeader className="flex flex-row items-center gap-2">
        <CircleFadingPlus className="h-6 w-6 text-blue-600" />
        <CardTitle className="text-md text-blue-700">
          24h Story Takeover Campaign
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div>
          <span className="font-semibold">
            This is a 24h Story Takeover Campaign
          </span>
        </div>
        <ul className="ml-6 list-disc">
          <li>
            You&apos;ll have the chance to take over the hotel&apos;s Instagram
            Stories for 24 hours during your stay.
          </li>
          <li>
            Share authentic, real-time content and give your audience a
            behind-the-scenes look at the hotel experience.
          </li>
          <li>
            Coordinate with the hotel at check-in to receive Instagram access.
          </li>
          <li>
            Be sure to review the posting guidelines below for tags, hashtags,
            and style tips.
          </li>
        </ul>
        <div className="mt-2 text-sm text-blue-700">
          This is a great way to showcase your creativity and connect with a new
          audience!
        </div>
      </CardContent>
    </Card>
  );
}
