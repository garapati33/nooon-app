import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Image from "@/components/image";

type ViewCampaignRoomImagesProps = { hotelRoomImages: string[] };

export function ViewCampaignRoomImages(props: ViewCampaignRoomImagesProps) {
  const { hotelRoomImages } = props;

  return (
    <Card className="max-w-fit md:max-w-[50%]">
      <CardHeader>
        <CardTitle>Room Images</CardTitle>
        <CardDescription>
          Images of the room type the campaign offers in the collaboration.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Carousel>
          <CarouselContent>
            {hotelRoomImages.map((item) => (
              <CarouselItem key={item} className="max-w-lg">
                <Image
                  src={item}
                  fill
                  alt="Hotel room image"
                  className="rounded-lg"
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="ml-16" />
          <CarouselNext className="mr-16" />
        </Carousel>
      </CardContent>
    </Card>
  );
}
