"use client";

import { Suspense, useEffect, useState } from "react";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/utils/supabase/client";
import Image from "next/image";
import {
  PlayCircle,
  Clock,
  FileImage,
  FileVideo,
  CheckCircle,
  X,
  Download,
  Eye,
} from "lucide-react";
import { MediaViewer } from "@/components/ui/media-viewer";

interface ContentPageProps {
  params: {
    hotelId: string;
  };
  searchParams?: {
    success?: string;
    canceled?: string;
    session_id?: string;
  };
}

interface ContentItem {
  id: string;
  type: string;
  url: string;
  fileName: string;
  fileSize: number;
  resolution: string | null;
  duration: number | null;
  deal: {
    influencer: {
      id: string;
      instagram: string | null;
      profile_picture: string | null;
    };
    campaign: {
      id: string;
      name: string;
      status: string;
    };
  };
  listing: {
    price: number;
    licenseType: string;
  } | null;
}

function ContentSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <Skeleton className="aspect-square w-full" />
            <CardContent className="p-4">
              <div className="space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <div className="flex justify-between">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-12" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-8 flex-1" />
                  <Skeleton className="h-8 flex-1" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return "";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function ContentBrowser({
  hotelId,
  searchParams,
}: {
  hotelId: string;
  searchParams?: {
    success?: string;
    canceled?: string;
    session_id?: string;
  };
}) {
  const [content, setContent] = useState<ContentItem[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"browse" | "purchases">("browse");
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showCanceledAlert, setShowCanceledAlert] = useState(false);
  const [mediaViewer, setMediaViewer] = useState<{
    isOpen: boolean;
    media: ContentItem | null;
  }>({ isOpen: false, media: null });

  // Helper function to check if content is purchased
  const isContentPurchased = (contentId: string) => {
    return purchases.some((purchase) => purchase.assetId === contentId);
  };

  const openMediaViewer = (media: ContentItem) => {
    setMediaViewer({ isOpen: true, media });
  };

  const closeMediaViewer = () => {
    setMediaViewer({ isOpen: false, media: null });
  };

  // Check for success/canceled parameters
  useEffect(() => {
    if (searchParams?.success === "true") {
      setShowSuccessAlert(true);
    }

    if (searchParams?.canceled === "true") {
      setShowCanceledAlert(true);
    }
  }, [searchParams]);

  useEffect(() => {
    async function fetchContent() {
      try {
        const response = await fetch(`/api/hotels/${hotelId}/content`);
        if (!response.ok) {
          throw new Error("Failed to fetch content");
        }
        const data = await response.json();
        setContent(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    async function fetchPurchases() {
      try {
        const response = await fetch(`/api/hotels/${hotelId}/purchases`);
        if (!response.ok) {
          // If endpoint doesn't exist yet, just set empty array
          setPurchases([]);
          return;
        }
        const data = await response.json();
        setPurchases(data);
      } catch (err) {
        // For now, just set empty array if purchases endpoint doesn't exist
        setPurchases([]);
      }
    }

    fetchContent();
    fetchPurchases();
  }, [hotelId]);

  if (loading) {
    return <ContentSkeleton />;
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="text-center">
            <p className="text-red-600">Error loading content: {error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Success/Canceled Alerts */}
      {showSuccessAlert && (
        <SuccessAlert onClose={() => setShowSuccessAlert(false)} />
      )}
      {showCanceledAlert && (
        <CanceledAlert onClose={() => setShowCanceledAlert(false)} />
      )}

      {/* Navigation */}
      <div className="flex space-x-4 border-b">
        <Button
          variant="ghost"
          className={`${activeTab === "browse" ? "border-b-2 border-blue-500" : ""}`}
          onClick={() => setActiveTab("browse")}
        >
          Browse Content
        </Button>
        <Button
          variant="ghost"
          className={`${activeTab === "purchases" ? "border-b-2 border-blue-500" : ""}`}
          onClick={() => setActiveTab("purchases")}
        >
          My Purchases
        </Button>
      </div>

      {/* Tab Content */}
      {activeTab === "purchases" ? (
        purchases.length === 0 ? (
          <Card>
            <CardContent className="p-8">
              <div className="space-y-4 text-center">
                <h3 className="text-lg font-medium">No Purchases Yet</h3>
                <p className="text-gray-600">
                  You haven&apos;t purchased any content yet. Browse available
                  content to make your first purchase.
                </p>
                <Button onClick={() => setActiveTab("browse")} className="mt-4">
                  Browse Content
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                My Purchases ({purchases.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {purchases.map((purchase) => (
                <Card
                  key={purchase.id}
                  className="overflow-hidden transition-shadow hover:shadow-lg"
                >
                  <div className="relative aspect-square bg-gray-100">
                    {purchase.asset.type === "image" ? (
                      <Image
                        src={purchase.asset.url || "/placeholder-image.jpg"}
                        alt={purchase.asset.fileName}
                        fill
                        className="object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = "/placeholder-image.jpg";
                        }}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <PlayCircle className="h-16 w-16 text-gray-400" />
                      </div>
                    )}

                    {/* Content type badge */}
                    <div className="absolute left-2 top-2">
                      <Badge
                        variant="secondary"
                        className="flex items-center gap-1"
                      >
                        {purchase.asset.type === "image" ? (
                          <FileImage className="h-3 w-3" />
                        ) : (
                          <FileVideo className="h-3 w-3" />
                        )}
                        {purchase.asset.type}
                      </Badge>
                    </div>

                    {/* Purchased badge */}
                    <div className="absolute right-2 top-2">
                      <Badge className="bg-green-500 text-white">
                        Purchased
                      </Badge>
                    </div>
                  </div>

                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div>
                        <h3 className="truncate font-medium">
                          {purchase.asset.fileName}
                        </h3>
                        <p className="text-sm text-gray-500">
                          by @
                          {purchase.asset.deal.influencer.instagram ||
                            "Unknown"}
                        </p>
                      </div>

                      <div className="flex justify-between text-sm text-gray-600">
                        <span>{formatFileSize(purchase.asset.fileSize)}</span>
                        {purchase.asset.resolution && (
                          <span>{purchase.asset.resolution}</span>
                        )}
                      </div>

                      {/* Purchase info */}
                      <div className="space-y-1 text-xs text-gray-500">
                        <div>Campaign: {purchase.asset.deal.campaign.name}</div>
                        <div>
                          Purchased:{" "}
                          {new Date(purchase.createdAt).toLocaleDateString()}
                        </div>
                        {/* <div>License: {purchase.licenseType}</div> */}
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            // Create download link
                            const link = document.createElement("a");
                            link.href = purchase.asset.url;
                            link.download = purchase.asset.fileName;
                            link.target = "_blank";
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                          }}
                        >
                          <Download className="mr-1 h-4 w-4" />
                          Download
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            window.open(purchase.asset.url, "_blank");
                          }}
                        >
                          <Eye className="mr-1 h-4 w-4" />
                          View
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )
      ) : // Browse tab content
      !content || content.length === 0 ? (
        <Card>
          <CardContent className="p-8">
            <div className="space-y-4 text-center">
              <h3 className="text-lg font-medium">No Content Available</h3>
              <p className="text-gray-600">
                No content is currently available for purchase. Content becomes
                available when influencer deals are completed or booked.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {content.map((item) => (
            <Card
              key={item.id}
              className="overflow-hidden transition-shadow hover:shadow-lg"
            >
              <div className="relative aspect-square bg-gray-100">
                {item.type === "image" ? (
                  <Image
                    src={item.url || "/placeholder-image.jpg"}
                    alt={item.fileName}
                    fill
                    className="object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/placeholder-image.jpg";
                    }}
                  />
                ) : (
                  <video
                    src={item.url}
                    className="h-full w-full object-cover"
                    controls
                    controlsList="nodownload"
                    onContextMenu={(e) => e.preventDefault()}
                    onError={(e) => {
                      console.log("Video failed to load, URL may be expired");
                    }}
                  />
                )}

                {/* Content type badge */}
                <div className="absolute left-2 top-2">
                  <Badge
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {item.type === "image" ? (
                      <FileImage className="h-3 w-3" />
                    ) : (
                      <FileVideo className="h-3 w-3" />
                    )}
                    {item.type}
                  </Badge>
                </div>

                {/* Duration for videos */}
                {item.type === "video" && item.duration && (
                  <div className="absolute bottom-2 right-2">
                    <Badge
                      variant="outline"
                      className="flex items-center gap-1 bg-black/50 text-white"
                    >
                      <Clock className="h-3 w-3" />
                      {formatDuration(item.duration)}
                    </Badge>
                  </div>
                )}
              </div>

              <CardContent className="p-4">
                <div className="space-y-3">
                  <div>
                    <h3 className="truncate font-medium">{item.fileName}</h3>
                    <p className="text-sm text-gray-500">
                      by @{item.deal.influencer.instagram || "Unknown"}
                    </p>
                  </div>

                  <div className="flex justify-between text-sm text-gray-600">
                    <span>{formatFileSize(item.fileSize)}</span>
                    {item.resolution && <span>{item.resolution}</span>}
                  </div>

                  {/* Campaign info */}
                  <div className="text-xs text-gray-500">
                    Campaign: {item.deal.campaign.name}
                  </div>

                  {/* Pricing info */}
                  {item.listing ? (
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-lg font-bold">
                          ${item.listing.price}
                        </span>
                        {/* <Badge variant="outline" className="ml-2 text-xs">
                          {item.listing.licenseType}
                        </Badge> */}
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500">Pricing not set</div>
                  )}

                  {/* Action buttons */}
                  <div className="flex gap-2 pt-2">
                    {isContentPurchased(item.id) ? (
                      <Button
                        disabled
                        className="w-full bg-green-100 text-green-700"
                      >
                        ✅ Already Purchased
                      </Button>
                    ) : item.listing ? (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => openMediaViewer(item)}
                        >
                          <Eye className="mr-1 h-4 w-4" />
                          Preview
                        </Button>
                        <Button
                          className="flex-1"
                          onClick={async () => {
                            try {
                              // Create Stripe checkout session
                              const response = await fetch(
                                `/api/stripe/create-checkout`,
                                {
                                  method: "POST",
                                  headers: {
                                    "Content-Type": "application/json",
                                  },
                                  body: JSON.stringify({
                                    contentId: item.id,
                                    hotelId: hotelId,
                                    influencerId: item.deal.influencer.id,
                                    price: item.listing?.price,
                                  }),
                                },
                              );

                              const { url } = await response.json();

                              // Redirect to Stripe Checkout
                              window.location.href = url;

                              // Note: In production, the webhook will handle creating the purchase record
                              // For local development, we'll create it manually when returning from Stripe
                            } catch (error) {
                              console.error("Checkout error:", error);
                            }
                          }}
                        >
                          Buy Now - ${item.listing.price}
                        </Button>
                      </>
                    ) : (
                      <Button variant="outline" className="w-full" disabled>
                        Not Available
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* MediaViewer */}
      {mediaViewer.media && (
        <MediaViewer
          isOpen={mediaViewer.isOpen}
          onClose={closeMediaViewer}
          media={{
            id: mediaViewer.media.id,
            type: mediaViewer.media.type as "image" | "video",
            url: mediaViewer.media.url,
            fileName: mediaViewer.media.fileName,
            fileSize: mediaViewer.media.fileSize,
            resolution: mediaViewer.media.resolution,
            duration: mediaViewer.media.duration,
          }}
          influencer={mediaViewer.media.deal.influencer}
          campaign={mediaViewer.media.deal.campaign}
        />
      )}
    </div>
  );
}

function SuccessAlert({ onClose }: { onClose: () => void }) {
  return (
    <Card className="border-green-200 bg-green-50">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <h3 className="font-medium text-green-800">
                Payment Successful!
              </h3>
              <p className="text-sm text-green-700">
                Your content purchase was completed successfully. You can now
                access your purchased content.
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function CanceledAlert({ onClose }: { onClose: () => void }) {
  return (
    <Card className="border-yellow-200 bg-yellow-50">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <X className="h-5 w-5 text-yellow-600" />
            <div>
              <h3 className="font-medium text-yellow-800">Payment Canceled</h3>
              <p className="text-sm text-yellow-700">
                Your payment was canceled. You can try purchasing the content
                again.
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ContentPage({
  params,
  searchParams,
}: ContentPageProps) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/login";
        return;
      }

      setUser(user);
      setLoading(false);
    }

    checkAuth();
  }, []);

  if (loading) {
    return <ContentSkeleton />;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Content Marketplace</h1>
        <p className="mt-2 text-gray-600">
          Browse and purchase high-quality content from influencers
        </p>
      </div>

      {/* Content Browser */}
      <ContentBrowser hotelId={params.hotelId} searchParams={searchParams} />
    </div>
  );
}
