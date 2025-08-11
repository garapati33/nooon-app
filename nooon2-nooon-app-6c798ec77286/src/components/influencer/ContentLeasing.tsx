"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PaymentSetupDialog } from "./PaymentSetupDialog";
import {
  DollarSign,
  Camera,
  TrendingUp,
  Users,
  FileImage,
  FileVideo,
  Calculator,
  CheckCircle,
  ArrowRight,
  Lightbulb,
  Star,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Clock,
} from "lucide-react";

interface ContentLeasingProps {
  influencerId: string;
  hasStripeAccount?: boolean;
  totalEarnings?: number;
  contentCount?: number;
  stripeConnectAccountId?: string | null;
  onboardingCompleted?: boolean;
}

export function ContentLeasing({
  influencerId,
  hasStripeAccount = false,
  totalEarnings = 0,
  contentCount = 0,
  stripeConnectAccountId,
  onboardingCompleted = false,
}: ContentLeasingProps) {
  const [estimatedPrice, setEstimatedPrice] = useState(25);
  const [estimatedSales, setEstimatedSales] = useState(5);
  const [isExpanded, setIsExpanded] = useState(false);

  const calculateEarnings = () => {
    const grossEarnings = estimatedPrice * estimatedSales;
    const platformFee = grossEarnings * 0.2;
    const netEarnings = grossEarnings - platformFee;
    return { grossEarnings, platformFee, netEarnings };
  };

  const { grossEarnings, platformFee, netEarnings } = calculateEarnings();

  const isPaymentSetupComplete = hasStripeAccount && onboardingCompleted;

  return (
    <div className="space-y-4">
      {/* Compact Hero Section */}
      <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-2">
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  💰 Turn Your Content Into Passive Income
                </h3>
                <p className="text-sm text-gray-600">
                  Sell your content after the campaigns to hotels directly via
                  nooon • Earn money per license • 80% to you
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge className="bg-green-100 text-xs text-green-800">
                <Star className="mr-1 h-3 w-3" />
                New
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center gap-2"
              >
                {isExpanded ? "Show Less" : "Learn More"}
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {totalEarnings > 0 && (
            <div className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-green-800">
                    Your Content Earnings
                  </p>
                  <p className="text-xl font-bold text-green-600">
                    ${totalEarnings.toFixed(2)}
                  </p>
                </div>
                <div className="text-right text-xs text-green-600">
                  <p>{contentCount} items sold</p>
                  <p>Keep earning passively!</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expandable Content */}
      {isExpanded && (
        <div className="space-y-4 duration-300 animate-in slide-in-from-top-2">
          {/* Quick Steps */}
          <Card>
            <CardContent className="p-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-lg border bg-white p-3 text-center">
                  <Camera className="mx-auto mb-2 h-6 w-6 text-blue-600" />
                  <h4 className="text-sm font-semibold">Upload Content</h4>
                  <p className="text-xs text-gray-600">
                    Share your best photos & videos
                  </p>
                </div>
                <div className="rounded-lg border bg-white p-3 text-center">
                  <Users className="mx-auto mb-2 h-6 w-6 text-green-600" />
                  <h4 className="text-sm font-semibold">Hotels Purchase</h4>
                  <p className="text-xs text-gray-600">
                    Hotels buy licenses to use your content
                  </p>
                </div>
                <div className="rounded-lg border bg-white p-3 text-center">
                  <TrendingUp className="mx-auto mb-2 h-6 w-6 text-purple-600" />
                  <h4 className="text-sm font-semibold">Earn Money</h4>
                  <p className="text-xs text-gray-600">
                    Get paid automatically (80% to you)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Earnings Calculator */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calculator className="h-5 w-5" />
                Quick Earnings Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Price per license (content)
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">$</span>
                    <Input
                      type="number"
                      value={estimatedPrice}
                      onChange={(e) =>
                        setEstimatedPrice(Number(e.target.value))
                      }
                      min="5"
                      max="200"
                      className="flex-1"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Sales per month
                  </label>
                  <Input
                    type="number"
                    value={estimatedSales}
                    onChange={(e) => setEstimatedSales(Number(e.target.value))}
                    min="1"
                    max="100"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Conservative estimate: 3-10
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-gray-50 p-3">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-xs text-gray-600">Gross Revenue</p>
                    <p className="text-lg font-semibold">${grossEarnings}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Platform Fee (20%)</p>
                    <p className="text-lg font-semibold text-red-600">
                      -${platformFee}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Your Earnings</p>
                    <p className="text-xl font-bold text-green-600">
                      ${netEarnings}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Content Types & Tips */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Lightbulb className="h-5 w-5" />
                What Content Sells Best?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h4 className="mb-3 flex items-center gap-2 font-semibold">
                    <FileImage className="h-4 w-4" />
                    High-Demand Photos
                  </h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Hotel exteriors & architecture
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Room interiors & amenities
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Food & dining experiences
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Local attractions & activities
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="mb-3 flex items-center gap-2 font-semibold">
                    <FileVideo className="h-4 w-4" />
                    Popular Videos
                  </h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Hotel tour walkthroughs
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Amenity showcases (pool, spa)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Local experiences & culture
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Seasonal content & events
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* How to Get Started */}
          <Card className="border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg text-amber-800">
                <ArrowRight className="h-5 w-5" />
                Complete Guide: How to Start Earning
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-6 md:grid-cols-2">
                  {/* Regular Deals Path */}
                  <div className="rounded-lg border border-amber-200 bg-white p-4">
                    <h4 className="mb-3 font-semibold text-amber-800">
                      📋 Regular Deal Process
                    </h4>
                    <ol className="space-y-2 text-sm text-gray-700">
                      <li className="flex items-start gap-2">
                        <span className="min-w-[24px] rounded-full bg-blue-100 px-2 py-1 text-center text-xs font-semibold text-blue-800">
                          1
                        </span>
                        <span>
                          <strong>Apply for deals</strong> - We will match you
                          with the best deals
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="min-w-[24px] rounded-full bg-blue-100 px-2 py-1 text-center text-xs font-semibold text-blue-800">
                          2
                        </span>
                        <span>
                          <strong>Get accepted</strong> - Hotel approves your
                          application
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="min-w-[24px] rounded-full bg-blue-100 px-2 py-1 text-center text-xs font-semibold text-blue-800">
                          3
                        </span>
                        <span>
                          <strong>Visit hotel</strong> - Enjoy your stay &
                          create content
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="min-w-[24px] rounded-full bg-blue-100 px-2 py-1 text-center text-xs font-semibold text-blue-800">
                          4
                        </span>
                        <span>
                          <strong>Fulfill requirements</strong> - Post on
                          Instagram as agreed & share content link for analytics
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="min-w-[24px] rounded-full bg-blue-100 px-2 py-1 text-center text-xs font-semibold text-blue-800">
                          5
                        </span>
                        <span>
                          <strong>Create Extra Content</strong> - Take
                          additional photos/videos
                        </span>
                      </li>
                    </ol>
                  </div>

                  {/* Content Licensing Path */}
                  <div className="rounded-lg border border-green-200 bg-white p-4">
                    <h4 className="mb-3 font-semibold text-green-800">
                      💰 Content Licensing Setup
                    </h4>
                    <ol className="space-y-2 text-sm text-gray-700">
                      <li className="flex items-start gap-2">
                        <span
                          className={`min-w-[24px] rounded-full px-2 py-1 text-center text-xs font-semibold ${
                            isPaymentSetupComplete
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {isPaymentSetupComplete ? "✓" : "1"}
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span>
                              <strong>Connect bank account</strong> - Set up
                              payments to receive earnings
                            </span>
                            {!isPaymentSetupComplete && (
                              <PaymentSetupDialog
                                influencerId={influencerId}
                                stripeConnectAccountId={stripeConnectAccountId}
                                onboardingCompleted={onboardingCompleted}
                                trigger={
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="ml-2 text-xs"
                                  >
                                    <CreditCard className="mr-1 h-3 w-3" />
                                    Set Up
                                  </Button>
                                }
                              />
                            )}
                          </div>
                          {isPaymentSetupComplete && (
                            <Badge
                              variant="secondary"
                              className="mt-1 bg-green-50 text-xs text-green-700"
                            >
                              ✓ Ready to receive payments
                            </Badge>
                          )}
                          {!isPaymentSetupComplete && (
                            <Badge
                              variant="secondary"
                              className="mt-1 bg-blue-50 text-xs text-blue-700"
                            >
                              <Clock className="mr-1 h-3 w-3" />
                              Optional - set up when ready to sell
                            </Badge>
                          )}
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="min-w-[24px] rounded-full bg-green-100 px-2 py-1 text-center text-xs font-semibold text-green-800">
                          2
                        </span>
                        <span>
                          <strong>Upload to marketplace</strong> - List extra
                          content for licensing
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="min-w-[24px] rounded-full bg-green-100 px-2 py-1 text-center text-xs font-semibold text-green-800">
                          3
                        </span>
                        <span>
                          <strong>Earn passive income</strong> - Get paid when
                          hotels buy licenses
                        </span>
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
