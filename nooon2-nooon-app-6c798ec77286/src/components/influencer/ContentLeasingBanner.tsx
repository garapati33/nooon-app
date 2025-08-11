"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  X,
  DollarSign,
  TrendingUp,
  ArrowRight,
  Camera,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface ContentLeasingBannerProps {
  onDismiss?: () => void;
  variant?: "default" | "compact" | "inline";
  showDismiss?: boolean;
}

export function ContentLeasingBanner({
  onDismiss,
  variant = "default",
  showDismiss = true,
}: ContentLeasingBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  if (dismissed) return null;

  if (variant === "compact") {
    return (
      <div className="mb-4 rounded-lg border border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50 p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <DollarSign className="h-5 w-5 text-blue-600" />
            <div>
              <p className="text-sm font-semibold">
                💰 Turn Your Content Into Income
              </p>
              <p className="text-xs text-gray-600">
                Sell your content after the campaigns to hotels directly via
                nooon
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="bg-green-100 text-xs text-green-800">New</Badge>
            <Button size="sm" variant="outline" className="text-xs">
              Learn More
              <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
            {showDismiss && (
              <Button size="sm" variant="ghost" onClick={handleDismiss}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (variant === "inline") {
    return (
      <div className="mb-4 border-l-4 border-blue-400 bg-blue-50 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-blue-600" />
            <p className="text-sm">
              <span className="font-semibold">💡 Pro Tip:</span> Your content
              could earn you passive income!
              <span className="ml-1 cursor-pointer text-blue-600 underline">
                Learn about content licensing →
              </span>
            </p>
          </div>
          {showDismiss && (
            <Button size="sm" variant="ghost" onClick={handleDismiss}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <Card className="mb-6 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
      <CardContent className="p-4">
        <div className="rounded-lg border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                <Camera className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="mb-2 text-lg font-semibold text-gray-900">
                💰 Start Selling Your Content to Hotels
              </h3>
              <p className="mb-4 text-gray-600">
                Turn your amazing travel content into a revenue stream! Hotels
                can now purchase your photos and videos to use in their
                marketing materials.
              </p>

              {!isExpanded && (
                <button
                  onClick={() => setIsExpanded(true)}
                  className="inline-flex items-center font-medium text-blue-600 hover:text-blue-700"
                >
                  Learn how to start earning{" "}
                  <ChevronDown className="ml-1 h-4 w-4" />
                </button>
              )}

              {isExpanded && (
                <div className="space-y-4">
                  <div className="rounded-lg border border-blue-100 bg-white p-4">
                    <h4 className="mb-3 font-semibold text-gray-900">
                      Quick Start Guide:
                    </h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center space-x-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-600">
                          1
                        </div>
                        <span>Upload your best travel photos and videos</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-600">
                          2
                        </div>
                        <span>
                          Set your selling price for each piece of content
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-600">
                          3
                        </div>
                        <span>
                          Hotels browse and purchase your content directly
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-600">
                          4
                        </div>
                        <span>
                          Get paid automatically when content is purchased
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      💡 Tip: High-quality, unique content sells best!
                    </div>
                    <button
                      onClick={() => setIsExpanded(false)}
                      className="text-blue-600 hover:text-blue-700"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
