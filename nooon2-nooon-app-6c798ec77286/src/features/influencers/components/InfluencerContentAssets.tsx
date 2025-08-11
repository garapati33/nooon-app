"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { contentAssetUploadSchema } from "@/schemas/contentAssetSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LicenseType } from "@prisma/client";
import { useServerAction } from "zsa-react";
import {
  uploadAndCreateContentAssetFormData,
  getContentAssetsByDeal,
  deleteContentAsset,
  refreshPreviewUrl,
} from "@/actions/campaign/contentAssetActions";
import { toast } from "sonner";
import startCase from "lodash.startcase";
import { useEffect, useState, useCallback } from "react";
import {
  Trash2,
  DollarSign,
  FileImage,
  FileVideo,
  Upload,
  RefreshCw,
  Clock,
  TrendingUp,
  ShoppingBag,
  Calendar,
  Edit,
  Check,
  X,
  Info,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { inferServerActionReturnData } from "zsa";
import Image from "next/image";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FollowerCounts } from "@prisma/client";

type Props = {
  dealId: string;
  followerCount?: FollowerCounts;
};

type ContentAsset = inferServerActionReturnData<
  typeof getContentAssetsByDeal
>[number];

export function InfluencerContentAssets({ dealId, followerCount }: Props) {
  const [existingAssets, setExistingAssets] = useState<ContentAsset[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [refreshingUrls, setRefreshingUrls] = useState<Set<string>>(new Set());
  const [purchaseStats, setPurchaseStats] = useState<Record<string, any>>({});
  const [editingPrice, setEditingPrice] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [isUpdatingPrice, setIsUpdatingPrice] = useState(false);

  const form = useForm<z.infer<typeof contentAssetUploadSchema>>({
    resolver: zodResolver(contentAssetUploadSchema),
    defaultValues: {
      price: 0,
      licenseType: LicenseType.BUY,
    },
  });

  const { execute: loadAssets } = useServerAction(getContentAssetsByDeal, {
    onSuccess: ({ data }) => {
      setExistingAssets(data);
    },
    onError: (error) => {
      console.error("Load assets error:", error);
    },
  });

  const { execute: deleteAsset } = useServerAction(deleteContentAsset, {
    onSuccess: () => {
      toast.success("Content asset deleted successfully!");
      loadExistingAssets();
    },
    onError: (error) => {
      console.error("Delete error:", error);

      // Show specific error message if available
      let errorMessage = "Failed to delete content asset";

      // Handle the server action error structure
      if (error?.err) {
        const errMessage = String(error.err);
        if (errMessage.includes("purchased by hotels")) {
          errorMessage =
            "Cannot delete content that has already been purchased by hotels";
        } else if (errMessage.includes("permission")) {
          errorMessage = "You don't have permission to delete this content";
        } else if (errMessage.includes("not found")) {
          errorMessage = "Content not found or already deleted";
        } else {
          errorMessage = errMessage;
        }
      }

      toast.error(errorMessage);
    },
  });

  const { execute: refreshUrl } = useServerAction(refreshPreviewUrl, {
    onSuccess: () => {
      // Success handling is now done in handleRefreshUrl
    },
    onError: (error) => {
      console.error("Refresh URL error:", error);
      toast.error("Failed to refresh preview URL");
    },
  });

  const loadPurchaseStats = useCallback(async () => {
    try {
      const response = await fetch(`/api/deals/${dealId}/purchase-stats`);
      if (response.ok) {
        const stats = await response.json();
        const statsMap = stats.reduce((acc: Record<string, any>, stat: any) => {
          acc[stat.assetId] = stat;
          return acc;
        }, {});
        setPurchaseStats(statsMap);
      }
    } catch (error) {
      console.error("Failed to load purchase stats:", error);
    }
  }, [dealId]);

  const loadExistingAssets = useCallback(() => {
    loadAssets({ dealId });
    loadPurchaseStats();
  }, [dealId, loadAssets, loadPurchaseStats]);

  useEffect(() => {
    loadExistingAssets();
  }, [loadExistingAssets]);

  const onSubmit = async (values: z.infer<typeof contentAssetUploadSchema>) => {
    if (!selectedFile) {
      toast.error("Please select a file to upload");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("price", values.price.toString());
      formData.append("licenseType", values.licenseType);
      formData.append("dealId", dealId);

      await uploadAndCreateContentAssetFormData(formData);

      toast.success("Content asset uploaded successfully!");
      form.reset();
      setSelectedFile(null);
      loadExistingAssets();
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload content asset");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAsset = (assetId: string) => {
    deleteAsset({ assetId, dealId });
  };

  const handleRefreshUrl = async (assetId: string) => {
    setRefreshingUrls((prev) => new Set(prev).add(assetId));
    try {
      const [data, error] = await refreshUrl({ assetId, dealId });
      if (data && !error) {
        // Update the specific asset in the list using the assetId we already have
        setExistingAssets((prev) =>
          prev.map((asset) =>
            asset.id === assetId ? { ...asset, url: data.url } : asset,
          ),
        );
        toast.success("Preview URL refreshed!");
      }
    } catch (error) {
      console.error("Refresh URL error:", error);
      toast.error("Failed to refresh preview URL");
    } finally {
      setRefreshingUrls((prev) => {
        const newSet = new Set(prev);
        newSet.delete(assetId);
        return newSet;
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size before allowing selection
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");

      let maxSize: number;
      let fileTypeLabel: string;

      if (isImage) {
        maxSize = 100 * 1024 * 1024; // 100MB for images
        fileTypeLabel = "image";
      } else if (isVideo) {
        maxSize = 2 * 1024 * 1024 * 1024; // 2GB for videos
        fileTypeLabel = "video";
      } else {
        toast.error(
          "Unsupported file type. Please select an image (JPEG, PNG, WebP) or video (MP4, MOV) file.",
        );
        e.target.value = ""; // Clear the input
        return;
      }

      if (file.size > maxSize) {
        const maxSizeMB = maxSize / (1024 * 1024);
        const fileSizeMB = (file.size / (1024 * 1024)).toFixed(1);
        toast.error(
          `File too large! ${fileTypeLabel} files must be under ${maxSizeMB}MB. Your file is ${fileSizeMB}MB.`,
        );
        e.target.value = ""; // Clear the input
        return;
      }

      setSelectedFile(file);
      // Update the form with the file
      form.setValue("file", file);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const isUrlExpiringSoon = (url: string) => {
    try {
      const urlObj = new URL(url);
      const expiresParam = urlObj.searchParams.get("Expires");
      if (!expiresParam) return false;

      const expiresTimestamp = parseInt(expiresParam) * 1000; // Convert to milliseconds
      const now = Date.now();
      const hoursUntilExpiry = (expiresTimestamp - now) / (1000 * 60 * 60);

      return hoursUntilExpiry < 2; // Show warning if expires in less than 2 hours
    } catch {
      return false;
    }
  };

  const getPricingGuidance = (followerCount?: FollowerCounts) => {
    if (!followerCount) {
      return {
        range: "$15-50",
        description: "Standard pricing for quality content",
        details:
          "Without follower data, we recommend starting with competitive pricing and adjusting based on sales performance.",
      };
    }

    switch (followerCount) {
      case FollowerCounts.Micro:
        return {
          range: "$15-35",
          description: "Great value for growing creators",
          details:
            "Micro-influencers (10K-100K followers) typically price content at $15-35. Your engaged audience makes your content valuable to niche markets.",
        };
      case FollowerCounts.MidTier:
        return {
          range: "$25-60",
          description: "Premium pricing for established reach",
          details:
            "Mid-tier influencers (100K-500K followers) can command $25-60 per asset. Your substantial reach appeals to broader hotel marketing campaigns.",
        };
      case FollowerCounts.Macro:
        return {
          range: "$40-100",
          description: "High-value content for major reach",
          details:
            "Macro-influencers (500K-1M followers) typically price at $40-100. Your large audience provides significant marketing value to hotels.",
        };
      case FollowerCounts.Mega:
        return {
          range: "$60-200+",
          description: "Premium pricing for massive influence",
          details:
            "Mega-influencers (1M+ followers) can charge $60-200+ per asset. Your massive reach and influence justify premium pricing for hotel marketing campaigns.",
        };
      default:
        return {
          range: "$15-50",
          description: "Standard pricing for quality content",
          details:
            "Start with competitive pricing and adjust based on performance and demand.",
        };
    }
  };

  const handleEditPrice = (assetId: string, currentPrice: number) => {
    setEditingPrice(assetId);
    setEditPrice(currentPrice);
  };

  const handleSavePrice = async (assetId: string) => {
    if (editPrice <= 0) {
      toast.error("Price must be greater than 0");
      return;
    }

    setIsUpdatingPrice(true);
    try {
      const response = await fetch(`/api/content-assets/${assetId}/price`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ price: editPrice }),
      });

      if (!response.ok) {
        throw new Error("Failed to update price");
      }

      // Update the local state
      setExistingAssets((prev) =>
        prev.map((asset) =>
          asset.id === assetId && asset.listing
            ? { ...asset, listing: { ...asset.listing, price: editPrice } }
            : asset,
        ),
      );

      toast.success("Price updated successfully!");
      setEditingPrice(null);
    } catch (error) {
      console.error("Update price error:", error);
      toast.error("Failed to update price");
    } finally {
      setIsUpdatingPrice(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingPrice(null);
    setEditPrice(0);
  };

  const pricingGuidance = getPricingGuidance(followerCount);

  return (
    <div className="space-y-6">
      {/* Pricing Guidance Card */}
      <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Users className="h-5 w-5" />
            Pricing Guidance
            {followerCount && (
              <Badge variant="outline" className="ml-2">
                {followerCount.replace(/([A-Z])/g, " $1").trim()}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-semibold text-blue-900">
                  Recommended Range: {pricingGuidance.range}
                </p>
                <p className="text-sm text-blue-700">
                  {pricingGuidance.description}
                </p>
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="text-blue-600">
                    <Info className="mr-2 h-4 w-4" />
                    Learn More
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Pricing Strategy for Your Content</DialogTitle>
                    <DialogDescription>
                      {pricingGuidance.details}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="rounded-lg bg-gray-50 p-4">
                      <h4 className="mb-2 font-semibold">💡 Pricing Tips:</h4>
                      <ul className="space-y-1 text-sm text-gray-700">
                        <li>
                          • Start within the recommended range and adjust based
                          on demand
                        </li>
                        <li>
                          • Higher quality content (4K photos, professional
                          videos) can command premium prices
                        </li>
                        <li>
                          • Unique locations or experiences may justify higher
                          pricing
                        </li>
                        <li>
                          • Monitor your sales performance and adjust
                          accordingly
                        </li>
                        <li>
                          • Consider seasonal demand (beach content in summer,
                          ski content in winter)
                        </li>
                      </ul>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing Assets */}
      {existingAssets && existingAssets?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Your Content Assets for Sale/Lease
            </CardTitle>
            <CardDescription>
              Manage your uploaded content that hotels can purchase or lease.
              Preview URLs expire after 24 hours for security. Click the edit
              icon to update pricing.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {existingAssets.map((asset) => (
                <div key={asset.id} className="space-y-3 rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {asset.type === "image" ? (
                        <FileImage className="h-4 w-4 text-blue-500" />
                      ) : (
                        <FileVideo className="h-4 w-4 text-purple-500" />
                      )}
                      <span className="text-sm font-medium capitalize">
                        {asset.type}
                      </span>
                      {isUrlExpiringSoon(asset.url) && (
                        <Clock className="h-4 w-4 text-amber-500" />
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRefreshUrl(asset.id)}
                        disabled={refreshingUrls.has(asset.id)}
                        className="text-blue-500 hover:text-blue-700"
                        title="Refresh preview URL"
                      >
                        <RefreshCw
                          className={`h-4 w-4 ${refreshingUrls.has(asset.id) ? "animate-spin" : ""}`}
                        />
                      </Button>
                      {/* Only show delete button if content hasn't been purchased */}
                      {!purchaseStats[asset.id] ||
                      purchaseStats[asset.id].purchaseCount === 0 ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteAsset(asset.id)}
                          className="text-red-500 hover:text-red-700"
                          title="Delete content"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      ) : (
                        <div className="rounded bg-green-50 px-2 py-1 text-xs text-green-600">
                          Sold
                        </div>
                      )}
                    </div>
                  </div>

                  {asset.type === "image" ? (
                    <div className="relative h-32 w-full overflow-hidden rounded">
                      <Image
                        src={asset.url}
                        alt="Content preview"
                        fill
                        className="object-cover"
                        onError={(e) => {
                          // If image fails to load, show refresh button
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  ) : (
                    <video
                      src={asset.url}
                      className="h-32 w-full rounded object-cover"
                      controls
                      onError={(e) => {
                        // If video fails to load, show refresh button
                        console.log("Video failed to load, URL may be expired");
                      }}
                    />
                  )}

                  <div className="space-y-2">
                    <div className="text-xs text-gray-500">
                      {asset.fileName && <div>File: {asset.fileName}</div>}
                      {asset.fileSize && (
                        <div>Size: {formatFileSize(asset.fileSize)}</div>
                      )}
                      {asset.resolution && (
                        <div>Resolution: {asset.resolution}</div>
                      )}
                      {asset.duration && <div>Duration: {asset.duration}s</div>}
                      {asset.storagePath && (
                        <div className="text-xs text-green-600">
                          ✓ Securely stored with flexible access control
                        </div>
                      )}
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        {editingPrice === asset.id ? (
                          <div className="flex flex-1 items-center gap-2">
                            <span className="text-sm">$</span>
                            <Input
                              type="number"
                              value={editPrice}
                              onChange={(e) =>
                                setEditPrice(Number(e.target.value))
                              }
                              className="h-8 w-20"
                              min="1"
                              step="0.01"
                            />
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleSavePrice(asset.id)}
                              disabled={isUpdatingPrice}
                              className="text-green-600 hover:text-green-700"
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={handleCancelEdit}
                              disabled={isUpdatingPrice}
                              className="text-red-600 hover:text-red-700"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <p className="text-lg font-semibold text-green-600">
                              ${asset.listing?.price}
                            </p>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                handleEditPrice(
                                  asset.id,
                                  asset.listing?.price || 0,
                                )
                              }
                              className="text-blue-600 hover:text-blue-700"
                              title="Edit price"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Purchase Statistics */}
                      {purchaseStats[asset.id] && (
                        <div className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3">
                          <div className="mb-2 flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-green-600" />
                            <span className="text-sm font-medium text-green-800">
                              Sales Performance
                            </span>
                          </div>
                          <div className="space-y-1 text-xs">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1">
                                <ShoppingBag className="h-3 w-3 text-green-600" />
                                <span className="text-green-700">Sales:</span>
                              </div>
                              <span className="font-medium text-green-800">
                                {purchaseStats[asset.id].purchaseCount}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1">
                                <DollarSign className="h-3 w-3 text-green-600" />
                                <span className="text-green-700">
                                  Earnings:
                                </span>
                              </div>
                              <span className="font-medium text-green-800">
                                $
                                {purchaseStats[asset.id].totalEarnings.toFixed(
                                  2,
                                )}
                              </span>
                            </div>
                            {purchaseStats[asset.id].recentPurchases.length >
                              0 && (
                              <div className="mt-2 border-t border-green-300 pt-2">
                                <div className="mb-1 flex items-center gap-1">
                                  <Calendar className="h-3 w-3 text-green-600" />
                                  <span className="text-green-700">
                                    Recent Sales:
                                  </span>
                                </div>
                                {purchaseStats[asset.id].recentPurchases
                                  .slice(0, 3)
                                  .map((purchase: any) => (
                                    <div
                                      key={purchase.id}
                                      className="text-xs text-green-600"
                                    >
                                      {purchase.hotel.name} - ${purchase.amount}{" "}
                                      (
                                      {new Date(
                                        purchase.createdAt,
                                      ).toLocaleDateString()}
                                      )
                                    </div>
                                  ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upload New Asset */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Content for Sale
          </CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            Upload high-quality photos or videos from your hotel visit. Files
            are securely stored with flexible access control for purchasers.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-6"
              autoComplete="off"
            >
              <div className="space-y-4 rounded-lg border p-4">
                <FormField
                  name="file"
                  control={form.control}
                  render={({ field: { onChange, ...field } }) => (
                    <FormItem>
                      <FormLabel>Content File</FormLabel>
                      <FormControl>
                        <div className="space-y-2">
                          <Input
                            type="file"
                            accept="image/jpeg,image/jpg,image/png,image/webp,video/mp4,video/mov,video/quicktime"
                            onChange={handleFileChange}
                            className="w-full"
                          />
                          {selectedFile && (
                            <div className="text-sm text-gray-600">
                              Selected: {selectedFile.name} (
                              {formatFileSize(selectedFile.size)})
                            </div>
                          )}
                          <div className="text-xs text-gray-500">
                            Supported: JPEG, PNG, WebP (max 100MB) • MP4, MOV
                            (max 2GB)
                          </div>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 md:grid-cols-1">
                  <FormField
                    name="price"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price (USD)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            min="0.01"
                            placeholder="50.00"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseFloat(e.target.value) || 0)
                            }
                            className="w-full"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="bg-[#EF7045] hover:bg-[#EF7045]/90"
                disabled={isUploading || !selectedFile}
              >
                {isUploading ? "Uploading..." : "Upload Content Asset"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
