"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { hotelAmenities } from "@/features/hotels/utils/hotelAmenities";
import { getCurrencySymbol } from "@/lib/common/getCurrencySymbol";
import {
  Campaign,
  Hotel,
  HotelRoom,
  RoomAmenities,
  UserType,
} from "@prisma/client";
import { format } from "date-fns";

type ViewCampaignBasicInfoProps = {
  hotel: Hotel;
  hotelRoom: HotelRoom;
  campaign: Campaign;
  userType?: UserType;
};

export function ViewCampaignBasicInfo(props: ViewCampaignBasicInfoProps) {
  const { hotel, hotelRoom, campaign, userType } = props;

  const amenitiesToShow = hotelRoom.ameneties.slice(0, 10);
  const hiddenAmenities = hotelRoom.ameneties.slice(10);
  const hiddenCount = hiddenAmenities.length;

  // Convert dateRanges to proper Date objects
  const dateRanges =
    (campaign.dateRanges as { from: string; to: string }[])?.map((range) => ({
      from: new Date(range.from),
      to: new Date(range.to),
    })) || [];

  return (
    <Card className="flex-1">
      <CardHeader>
        <CardTitle>Basic Info</CardTitle>
        <CardDescription>Basic campaign information.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col md:flex-row md:gap-12">
        <div className="basis-2/5 space-y-4 md:space-y-6">
          <div>
            <Label>HOTEL NAME</Label>
            <p className="text-sm">{hotel.name}</p>
          </div>
          <div>
            <Label>ADDRESS</Label>
            <p className="text-sm">{hotel.address}</p>
          </div>
          <div>
            <Label>ROOM</Label>
            <p className="text-sm">{hotelRoom.name}</p>
          </div>
          <div>
            <Label>HOTEL PHONE NUMBER</Label>
            <p className="text-sm">{hotel.phone}</p>
          </div>
        </div>
        <div className="space-y-6 md:border-l md:pl-6">
          <div>
            <Label>HOTEL EMAIL</Label>
            <p className="text-sm">{hotel.email}</p>
          </div>
          {userType !== "INFLUENCER" && (
            <div>
              <Label>PRICE PER NIGHT</Label>
              <p className="text-sm">
                {getCurrencySymbol(hotelRoom.currency)}
                {hotelRoom.pricePerNight}
              </p>
            </div>
          )}
          <div>
            <Label>MAXIMUM NUMBER OF NIGHTS</Label>
            <p className="text-sm">{campaign.max_nights}</p>
          </div>
          <div>
            <Label>AVAILABLE DATE RANGES</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {dateRanges.map((range, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {format(range.from, "dd.MM.yyyy")} -{" "}
                  {format(range.to, "dd.MM.yyyy")}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
      <CardContent>
        <div>
          <Label>ROOM AMENITIES</Label>
          <div>
            <div className="block md:hidden">
              {hotelRoom.ameneties.map((amenity) => (
                <Badge
                  key={amenity}
                  variant="outline"
                  className="mr-2 mt-2 text-sm font-normal"
                >
                  {hotelAmenities[amenity as RoomAmenities]}
                </Badge>
              ))}
            </div>
            <div className="hidden md:block">
              {amenitiesToShow.map((amenity) => (
                <Badge
                  key={amenity}
                  variant="outline"
                  className="mr-2 mt-2 text-sm font-normal"
                >
                  {hotelAmenities[amenity as RoomAmenities]}
                </Badge>
              ))}
              {hiddenCount > 0 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <Badge
                        className="cursor-pointer text-sm"
                        variant="outline"
                      >
                        {hiddenCount} +
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent
                      className="flex flex-wrap pb-3"
                      style={{ maxWidth: "900px" }}
                    >
                      {hiddenAmenities.map((amenity) => (
                        <Badge
                          key={amenity}
                          variant="outline"
                          className="mr-2 mt-2 text-sm font-normal"
                        >
                          {hotelAmenities[amenity as RoomAmenities]}
                        </Badge>
                      ))}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
