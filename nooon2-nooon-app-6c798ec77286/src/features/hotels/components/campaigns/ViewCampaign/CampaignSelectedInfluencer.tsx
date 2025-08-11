"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { getFollowerCountDescription } from "@/features/influencers/utils/enumFollowerCount";
import { FollowerCounts, Influencer, User, UserType } from "@prisma/client";
import Image from "@/components/image";
import { translateAgeGroups } from "@/features/influencers/utils/enumAgeGroups";
import { globalCountriesArray } from "@/lib/common/countries";
import { useChat } from "@/features/chat/hooks/useChat";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export function CampaignSelectedInfluecer({
  hotelId,
  influencer,
}: {
  hotelId: string;
  influencer?: Influencer & { user: User };
}) {
  const { openChat, hasUnreadMessages } = useChat();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const supabase = createClient();
  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setCurrentUser(user as unknown as User);
    };
    getUser();
  }, [supabase]);
  if (!influencer || !influencer.user)
    return (
      <Card>
        <CardHeader>
          <CardTitle>Influencer details</CardTitle>
          <CardDescription>
            No influencer has been assigned yet.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Influencer details</CardTitle>
          <CardDescription>
            Selected influencer for this campaign.
          </CardDescription>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-2"
          onClick={async () => {
            await openChat(influencer.user.id, hotelId, influencer.user.id);
          }}
        >
          <MessageCircle className="h-4 w-4" />
          Chat
          {hasUnreadMessages && (
            <div className="h-2 w-2 rounded-full bg-red-500" />
          )}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center p-4 md:flex-row md:items-start md:space-x-8">
          <div className="h-24 w-24 md:mr-8 md:mt-4 md:h-36 md:w-36">
            <Image
              src={influencer?.profile_picture ?? ""}
              alt={influencer.user.name}
              fill
              className="rounded-full object-cover"
              width={144}
              height={144}
            />
          </div>
          <div>
            <table className="text-sm">
              <tbody>
                <tr>
                  <td className="text-lg">{influencer.user.name}</td>
                </tr>
                {influencer.instagram && (
                  <tr>
                    <td className="font-medium text-gray-500">Instagram:</td>
                    <td className="py-2">
                      <a
                        href={`https://instagram.com/${influencer.instagram.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//, "").replace(/^@/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        @
                        {influencer.instagram
                          .replace(
                            /^(https?:\/\/)?(www\.)?instagram\.com\//,
                            "",
                          )
                          .replace(/^@/, "")}{" "}
                      </a>
                    </td>
                  </tr>
                )}
                <tr>
                  <td className="font-medium text-gray-500">Location:</td>
                  <td className="py-2">{influencer.location}</td>
                </tr>
                <tr>
                  <td className="font-medium text-gray-500">Follower Count:</td>
                  <td className="py-2">
                    {getFollowerCountDescription(
                      influencer.follower_count as FollowerCounts,
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="pr-6 font-medium text-gray-500">
                    Engagement Rate:
                  </td>
                  <td className="py-2">{influencer.engagement_rate} %</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div>
            <table className="text-sm">
              <tbody>
                <tr>
                  <td className="text-lg">Audience</td>
                </tr>
                <tr>
                  <td className="font-medium text-gray-500">Countries:</td>
                  <td className="py-2">
                    {influencer.countries
                      .map((value) => {
                        const country = globalCountriesArray.find(
                          (country) => country.value === value,
                        );
                        return country ? country.label : value;
                      })
                      .join(", ") ?? ""}
                  </td>
                </tr>
                <tr>
                  <td className="font-medium text-gray-500">Cities:</td>
                  <td className="py-2">{influencer.cities.join(", ") ?? ""}</td>
                </tr>
                {influencer.gender_split && influencer.gender_split !== 50 && (
                  <tr>
                    <td className="font-medium text-gray-500">Gender split:</td>
                    <td className="py-2">
                      {influencer.gender_split}% Female,{" "}
                      {100 - influencer.gender_split}% Male
                    </td>
                  </tr>
                )}
                <tr>
                  <td className="pr-6 font-medium text-gray-500">
                    Age groups:
                  </td>
                  <td className="py-2">
                    <span>
                      {influencer.age_groups
                        .map((group) => translateAgeGroups(group))
                        .join(", ")}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="mt-4 px-4 text-sm text-gray-700">
          <p className="whitespace-pre-wrap leading-relaxed">
            {influencer.bio}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
