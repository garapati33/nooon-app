import { getAnalyticsByDealId } from "@/actions/campaign/hotelCampaignActions";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import startCase from "lodash.startcase";
import Script from "next/script";

type ViewCampaignAnalyticsProps = {
  dealId: string;
  hotelId: string;
};

export async function ViewCampaignAnalytics(props: ViewCampaignAnalyticsProps) {
  const { dealId, hotelId } = props;

  const deal = await getAnalyticsByDealId({
    dealId,
    hotelId: hotelId,
  });
  if (!deal || !deal[0]) return null;
  return (
    <Card className="flex-1">
      <CardHeader>
        <CardTitle>Analytics</CardTitle>
        <CardDescription>
          Insights and analytics for campaign-related Instagram content.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {deal[0].instaContents.map((content) => (
            <div
              key={content.id}
              className="space-y-4 rounded-lg bg-gray-100 p-4 shadow"
            >
              <h3 className="font-bold">
                {startCase(content.type.toLowerCase())}
              </h3>

              <Script async src="https://www.instagram.com/embed.js"></Script>
              <blockquote
                className="instagram-media w-full"
                data-instgrm-permalink={content.url}
                data-instgrm-version="14"
                style={{ maxWidth: "100%" }}
              ></blockquote>

              <div className="mt-4 rounded-lg bg-gray-50 p-3">
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  {content.insights.map((insight) => (
                    <div
                      key={insight.name}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="mr-2 truncate text-gray-600">
                        {startCase(insight.name)}:
                      </span>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Badge
                              className="min-w-[40px] cursor-pointer text-right"
                              variant="secondary"
                            >
                              {insight.value}
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent
                            className="max-w-[200px] text-xs"
                            side="bottom"
                          >
                            <p>{insight.description}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
