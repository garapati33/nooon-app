"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Download,
  Eye,
  Filter,
  Image as ImageIcon,
  Video,
  User,
  Calendar,
  DollarSign,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

interface Purchase {
  id: string;
  createdAt: string;
  amount: number;
  licenseType: "BUY";
  asset: {
    id: string;
    fileName: string;
    type: string;
    url: string;
    thumbnailUrl: string | null;
    deal: {
      influencer: {
        instagram: string;
        profile_picture: string | null;
      };
      campaign: {
        name: string;
      };
    };
  };
}

interface PurchasedContentProps {
  hotelId: string;
  purchasedContent: Purchase[];
  onDownload: (
    assetId: string,
  ) => Promise<{ url: string; fileName: string; licenseType: string }>;
}

export default function PurchasedContent({
  hotelId,
  purchasedContent,
  onDownload,
}: PurchasedContentProps) {
  const [filterType, setFilterType] = useState<"all" | "image" | "video">(
    "all",
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [downloadingAssets, setDownloadingAssets] = useState(new Set<string>());

  const filteredContent = purchasedContent.filter((purchase) => {
    const matchesType =
      filterType === "all" || purchase.asset.type === filterType;
    const matchesSearch =
      searchTerm === "" ||
      purchase.asset.fileName.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesType && matchesSearch;
  });

  const handleDownload = async (assetId: string) => {
    if (downloadingAssets.has(assetId)) return;

    setDownloadingAssets((prev) => new Set(Array.from(prev).concat(assetId)));

    try {
      const { url, fileName, licenseType } = await onDownload(assetId);

      // Create a temporary link to download the file
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(`${fileName} download started`);
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download content");
    } finally {
      setDownloadingAssets((prev) => {
        const newSet = new Set(Array.from(prev));
        newSet.delete(assetId);
        return newSet;
      });
    }
  };

  const totalSpent = purchasedContent.reduce(
    (sum, purchase) => sum + purchase.amount,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Purchased Content</h2>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{filteredContent.length} assets owned</Badge>
          <Badge variant="secondary">
            Total spent: ${totalSpent.toFixed(2)}
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                placeholder="Search by filename..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="type-filter">Content Type</Label>
              <Select
                value={filterType}
                onValueChange={(value: any) => setFilterType(value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="image">Images</SelectItem>
                  <SelectItem value="video">Videos</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setFilterType("all");
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Grid */}
      {filteredContent.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              {purchasedContent.length === 0
                ? "No content purchased yet"
                : "No content matches current filters"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredContent.map((purchase) => (
            <Card key={purchase.id} className="overflow-hidden">
              <div className="relative">
                {/* Media Preview */}
                <div className="relative flex aspect-square items-center justify-center bg-gray-100">
                  {purchase.asset.type === "image" ? (
                    <Image
                      src={purchase.asset.url}
                      alt={purchase.asset.fileName}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-500">
                      <Video className="mb-2 h-12 w-12" />
                      <p className="text-sm">Video</p>
                    </div>
                  )}
                </div>

                {/* Content Type Badge */}
                <div className="absolute right-2 top-2">
                  <Badge variant="secondary" className="bg-white/90">
                    {purchase.asset.type === "image" ? (
                      <ImageIcon className="mr-1 h-3 w-3" />
                    ) : (
                      <Video className="mr-1 h-3 w-3" />
                    )}
                    {purchase.asset.type}
                  </Badge>
                </div>

                {/* Owned Badge */}
                <div className="absolute left-2 top-2">
                  <Badge variant="default" className="bg-green-600">
                    Owned
                  </Badge>
                </div>
              </div>

              <CardContent className="p-4">
                <div className="space-y-3">
                  {/* File Info */}
                  <div>
                    <h3 className="truncate font-semibold">
                      {purchase.asset.fileName}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Purchased:{" "}
                      {new Date(purchase.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Purchase Details */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Price Paid:
                      </span>
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        <span className="font-medium">${purchase.amount}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => window.open(purchase.asset.url, "_blank")}
                    >
                      <Eye className="mr-1 h-3 w-3" />
                      Preview
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => handleDownload(purchase.asset.id)}
                      disabled={downloadingAssets.has(purchase.asset.id)}
                    >
                      <Download className="mr-1 h-3 w-3" />
                      {downloadingAssets.has(purchase.asset.id)
                        ? "Downloading..."
                        : "Download"}
                    </Button>
                  </div>

                  {/* License Info */}
                  <div className="border-t pt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-xs"
                      onClick={() => {
                        // Could open a modal with license details
                        toast.info(
                          `${purchase.licenseType} license terms apply`,
                        );
                      }}
                    >
                      <FileText className="mr-1 h-3 w-3" />
                      View License Terms
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
