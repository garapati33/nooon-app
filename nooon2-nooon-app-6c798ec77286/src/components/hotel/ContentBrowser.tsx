"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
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
  ShoppingCart,
  Eye,
  Download,
  Filter,
  Image as ImageIcon,
  Video,
  User,
  Calendar,
  DollarSign,
  X,
} from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

interface ContentAsset {
  id: string;
  type: "image" | "video";
  fileName: string;
  url: string;
  createdAt: string;
  listing: {
    id: string;
    price: number;
    licenseType: "BUY";
  } | null;
  deal: {
    id: string;
    influencer: {
      id: string;
      instagram: string;
      profile_picture: string | null;
    };
    campaign: {
      id: string;
      name: string;
      status: string;
    };
  };
}

interface ContentBrowserProps {
  hotelId: string;
  availableContent: ContentAsset[];
  onPurchase: (assetIds: string[]) => Promise<void>;
}

export default function ContentBrowser({
  hotelId,
  availableContent,
  onPurchase,
}: ContentBrowserProps) {
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [filterType, setFilterType] = useState<"all" | "image" | "video">(
    "all",
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const filteredContent = availableContent.filter((asset) => {
    if (!asset.listing) return false;

    const matchesType = filterType === "all" || asset.type === filterType;
    const matchesSearch =
      searchTerm === "" ||
      asset.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.deal.influencer.instagram
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      asset.deal.campaign.name.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesType && matchesSearch;
  });

  const handleSelectAsset = (assetId: string, checked: boolean) => {
    if (checked) {
      setSelectedAssets([...selectedAssets, assetId]);
    } else {
      setSelectedAssets(selectedAssets.filter((id) => id !== assetId));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedAssets(filteredContent.map((asset) => asset.id));
    } else {
      setSelectedAssets([]);
    }
  };

  const handlePurchase = async () => {
    if (selectedAssets.length === 0) {
      toast.error("Please select at least one asset to purchase");
      return;
    }

    setIsLoading(true);
    try {
      await onPurchase(selectedAssets);
      setSelectedAssets([]);
      toast.success("Purchase initiated successfully!");
    } catch (error) {
      console.error("Purchase error:", error);
      toast.error("Failed to initiate purchase");
    } finally {
      setIsLoading(false);
    }
  };

  const totalPrice = selectedAssets.reduce((sum, assetId) => {
    const asset = availableContent.find((a) => a.id === assetId);
    return sum + (asset?.listing?.price || 0);
  }, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Available Content</h2>
        <div className="flex items-center gap-2">
          <Badge variant="outline">
            {filteredContent.length} assets available
          </Badge>
          {selectedAssets.length > 0 && (
            <Button
              onClick={handlePurchase}
              disabled={isLoading}
              className="gap-2"
            >
              <ShoppingCart className="h-4 w-4" />
              Purchase Selected (${totalPrice.toFixed(2)})
            </Button>
          )}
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
          <div className="mb-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <span className="text-sm font-medium">Filters:</span>
            </div>

            <Select
              value={filterType}
              onValueChange={(value: "all" | "image" | "video") =>
                setFilterType(value)
              }
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="image">Images</SelectItem>
                <SelectItem value="video">Videos</SelectItem>
              </SelectContent>
            </Select>

            {filterType !== "all" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFilterType("all");
                }}
                className="h-8 px-2 text-xs"
              >
                Clear filters
                <X className="ml-1 h-3 w-3" />
              </Button>
            )}
          </div>
          <div>
            <Label htmlFor="search">Search</Label>
            <Input
              id="search"
              placeholder="Search by filename, influencer, or campaign..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Select All */}
      {filteredContent.length > 0 && (
        <div className="flex items-center space-x-2">
          <Checkbox
            id="select-all"
            checked={selectedAssets.length === filteredContent.length}
            onCheckedChange={handleSelectAll}
          />
          <Label htmlFor="select-all">
            Select all {filteredContent.length} assets
          </Label>
        </div>
      )}

      {/* Content Grid */}
      {filteredContent.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              No content available with current filters
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredContent.map((asset) => (
            <Card key={asset.id} className="overflow-hidden">
              <div className="relative">
                {/* Media Preview */}
                <div className="flex aspect-square items-center justify-center bg-gray-100">
                  {asset.type === "image" ? (
                    <Image
                      src={asset.url}
                      alt={asset.fileName}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-500">
                      <Video className="mb-2 h-12 w-12" />
                      <p className="text-sm">Video Preview</p>
                    </div>
                  )}
                </div>

                {/* Selection Checkbox */}
                <div className="absolute left-2 top-2">
                  <Checkbox
                    checked={selectedAssets.includes(asset.id)}
                    onCheckedChange={(checked) =>
                      handleSelectAsset(asset.id, checked as boolean)
                    }
                    className="bg-white"
                  />
                </div>

                {/* Content Type Badge */}
                <div className="absolute right-2 top-2">
                  <Badge variant="secondary" className="bg-white/90">
                    {asset.type === "image" ? (
                      <ImageIcon className="mr-1 h-3 w-3" />
                    ) : (
                      <Video className="mr-1 h-3 w-3" />
                    )}
                    {asset.type}
                  </Badge>
                </div>
              </div>

              <CardContent className="p-4">
                <div className="space-y-3">
                  {/* File Info */}
                  <div>
                    <h3 className="truncate font-semibold">{asset.fileName}</h3>
                    <p className="text-sm text-muted-foreground">
                      {new Date(asset.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Influencer Info */}
                  <div className="flex items-center gap-2">
                    <div className="relative flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-gray-200">
                      {asset.deal.influencer.profile_picture ? (
                        <Image
                          src={asset.deal.influencer.profile_picture}
                          alt={asset.deal.influencer.instagram}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <User className="h-3 w-3" />
                      )}
                    </div>
                    <span className="text-sm font-medium">
                      @{asset.deal.influencer.instagram}
                    </span>
                  </div>

                  {/* Campaign Info */}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span className="truncate">{asset.deal.campaign.name}</span>
                  </div>

                  {/* Price and License */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      <span className="font-bold">${asset.listing!.price}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => window.open(asset.url, "_blank")}
                    >
                      <Eye className="mr-1 h-3 w-3" />
                      Preview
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
