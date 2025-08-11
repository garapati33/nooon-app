"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PaymentSetupDialog } from "./PaymentSetupDialog";
import {
  DollarSign,
  Camera,
  TrendingUp,
  Users,
  Calculator,
  CheckCircle,
  Star,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Clock,
  Sparkles,
  FileImage,
  FileVideo,
  Lightbulb,
  ArrowRight,
} from "lucide-react";

interface ContentEarningsBannerProps {
  influencerId: string;
  hasStripeAccount?: boolean;
  totalEarnings?: number;
  contentCount?: number;
  stripeConnectAccountId?: string | null;
  onboardingCompleted?: boolean;
}

export function ContentEarningsBanner({
  influencerId,
  hasStripeAccount = false,
  totalEarnings = 0,
  contentCount = 0,
  stripeConnectAccountId,
  onboardingCompleted = false,
}: ContentEarningsBannerProps) {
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

  // Fix the payment setup status logic
  const isPaymentSetupComplete = onboardingCompleted && stripeConnectAccountId;
  const isOnboardingInProgress = stripeConnectAccountId && !onboardingCompleted;
  const isPaymentSetupNotStarted = !stripeConnectAccountId;

  return (
    <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50">
      <CardContent className="p-3 sm:p-4">
        {/* Main Header */}
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <div className="flex-shrink-0 rounded-lg bg-blue-100 p-2">
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <h3 className="text-base font-semibold leading-tight sm:text-lg">
                    💰 Turn Your Content Into Passive Income
                  </h3>
                  <Badge className="flex-shrink-0 bg-green-100 text-xs text-green-800">
                    <Star className="mr-1 h-3 w-3" />
                    New
                  </Badge>
                </div>
                <p className="text-xs text-gray-600 sm:text-sm">
                  Sell your content after the campaigns to hotels directly via
                  nooon • Earn money per license • 80% to you
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex flex-shrink-0 items-center gap-2 text-xs sm:text-sm"
            >
              {isExpanded ? "Show Less" : "Learn More"}
              {isExpanded ? (
                <ChevronUp className="h-3 w-3 sm:h-4 sm:w-4" />
              ) : (
                <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Payment Setup Status */}
        <div className="mt-3 flex flex-col gap-3 rounded-lg border bg-white p-3 sm:mt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`flex-shrink-0 rounded-full p-2 ${
                isPaymentSetupComplete
                  ? "bg-green-100"
                  : isOnboardingInProgress
                    ? "bg-yellow-100"
                    : "bg-gray-100"
              }`}
            >
              {isPaymentSetupComplete ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : isOnboardingInProgress ? (
                <Clock className="h-4 w-4 text-yellow-600" />
              ) : (
                <CreditCard className="h-4 w-4 text-gray-600" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium sm:text-sm">
                {isPaymentSetupComplete
                  ? "✅ Ready to receive payments"
                  : isOnboardingInProgress
                    ? "In Progress"
                    : "Set up payments to start earning"}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                {isPaymentSetupComplete
                  ? "Your bank account is connected and ready"
                  : isOnboardingInProgress
                    ? "You've started onboarding but didn't finish"
                    : "Optional - set up when you're ready to sell content"}
              </p>
            </div>
          </div>
          <div className="flex flex-shrink-0 items-center justify-end gap-2 sm:justify-start">
            {isPaymentSetupComplete ? (
              <Button variant="default" size="sm" asChild className="text-xs">
                <a href="/dashboard/influencer/earnings">
                  <TrendingUp className="mr-1 h-3 w-3" />
                  View Earnings
                </a>
              </Button>
            ) : (
              <PaymentSetupDialog
                influencerId={influencerId}
                stripeConnectAccountId={stripeConnectAccountId}
                onboardingCompleted={onboardingCompleted}
                trigger={
                  <Button variant="outline" size="sm" className="text-xs">
                    <CreditCard className="mr-1 h-3 w-3" />
                    {isOnboardingInProgress ? "Continue Setup" : "Set Up"}
                  </Button>
                }
              />
            )}
            {isPaymentSetupComplete && (
              <Badge
                variant="secondary"
                className={`text-xs ${
                  isPaymentSetupComplete
                    ? "bg-green-50 text-green-700"
                    : isOnboardingInProgress
                      ? "bg-yellow-50 text-yellow-700"
                      : "bg-blue-50 text-blue-700"
                }`}
              >
                {isPaymentSetupComplete
                  ? "Connected"
                  : isOnboardingInProgress
                    ? "In Progress"
                    : "Not Started"}
              </Badge>
            )}
          </div>
        </div>

        {/* Earnings Display */}
        {totalEarnings > 0 && (
          <div className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-green-800 sm:text-sm">
                  Your Content Earnings
                </p>
                <p className="text-lg font-bold text-green-600 sm:text-xl">
                  ${totalEarnings.toFixed(2)}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:items-end">
                <div className="text-left text-xs text-green-600 sm:text-right">
                  <p>{contentCount} items sold</p>
                  <p>Keep earning passively!</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="self-start text-xs sm:self-end"
                >
                  <a href="/dashboard/influencer/earnings">
                    <TrendingUp className="mr-1 h-3 w-3" />
                    View Details
                  </a>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Expandable Content */}
        {isExpanded && (
          <div className="mt-3 space-y-3 duration-300 animate-in slide-in-from-top-2 sm:mt-4 sm:space-y-4">
            {/* Quick Steps */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              <div className="rounded-lg border bg-white p-3 text-center">
                <Camera className="mx-auto mb-2 h-5 w-5 text-blue-600 sm:h-6 sm:w-6" />
                <h4 className="text-xs font-semibold sm:text-sm">
                  Upload Content
                </h4>
                <p className="mt-1 text-xs text-gray-600">
                  Share your best photos & videos
                </p>
              </div>
              <div className="rounded-lg border bg-white p-3 text-center">
                <Users className="mx-auto mb-2 h-5 w-5 text-green-600 sm:h-6 sm:w-6" />
                <h4 className="text-xs font-semibold sm:text-sm">
                  Hotels Purchase
                </h4>
                <p className="mt-1 text-xs text-gray-600">
                  Hotels buy licenses to use your content
                </p>
              </div>
              <div className="rounded-lg border bg-white p-3 text-center">
                <TrendingUp className="mx-auto mb-2 h-5 w-5 text-purple-600 sm:h-6 sm:w-6" />
                <h4 className="text-xs font-semibold sm:text-sm">Earn Money</h4>
                <p className="mt-1 text-xs text-gray-600">
                  Get paid automatically (80% to you)
                </p>
              </div>
            </div>

            {/* Quick Calculator */}
            <div className="rounded-lg border bg-white p-3 sm:p-4">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-medium">
                <Calculator className="h-4 w-4" />
                Quick Earnings Calculator
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Price per license
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm">$</span>
                    <Input
                      type="number"
                      value={estimatedPrice}
                      onChange={(e) =>
                        setEstimatedPrice(Number(e.target.value))
                      }
                      min="5"
                      max="200"
                      className="h-8 flex-1 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Sales per month
                  </label>
                  <Input
                    type="number"
                    value={estimatedSales}
                    onChange={(e) => setEstimatedSales(Number(e.target.value))}
                    min="1"
                    max="100"
                    className="h-8 text-sm"
                  />
                </div>
              </div>
              <div className="mt-3 rounded-lg bg-gray-50 p-3">
                <div className="grid grid-cols-1 gap-3 text-center sm:grid-cols-3 sm:gap-4">
                  <div>
                    <p className="text-xs text-gray-600">Gross Revenue</p>
                    <p className="text-sm font-semibold">${grossEarnings}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Platform Fee (20%)</p>
                    <p className="text-sm font-semibold text-red-600">
                      -${platformFee}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Your Earnings</p>
                    <p className="text-base font-bold text-green-600 sm:text-lg">
                      ${netEarnings}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Content Types & Tips */}
            <div className="rounded-lg border bg-white p-3 sm:p-4">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-medium">
                <Lightbulb className="h-4 w-4" />
                What Content Sells Best?
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
                <div>
                  <h5 className="mb-3 flex items-center gap-2 text-xs font-medium sm:text-sm">
                    <FileImage className="h-4 w-4" />
                    High-Demand Photos
                  </h5>
                  <ul className="space-y-2 text-xs sm:text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 flex-shrink-0 text-green-500 sm:h-4 sm:w-4" />
                      <span>Hotel exteriors & architecture</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 flex-shrink-0 text-green-500 sm:h-4 sm:w-4" />
                      <span>Room interiors & amenities</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 flex-shrink-0 text-green-500 sm:h-4 sm:w-4" />
                      <span>Food & dining experiences</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 flex-shrink-0 text-green-500 sm:h-4 sm:w-4" />
                      <span>Local attractions & activities</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h5 className="mb-3 flex items-center gap-2 text-xs font-medium sm:text-sm">
                    <FileVideo className="h-4 w-4" />
                    Popular Videos
                  </h5>
                  <ul className="space-y-2 text-xs sm:text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 flex-shrink-0 text-green-500 sm:h-4 sm:w-4" />
                      <span>Hotel tour walkthroughs</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 flex-shrink-0 text-green-500 sm:h-4 sm:w-4" />
                      <span>Amenity showcases (pool, spa)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 flex-shrink-0 text-green-500 sm:h-4 sm:w-4" />
                      <span>Local experiences & culture</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 flex-shrink-0 text-green-500 sm:h-4 sm:w-4" />
                      <span>Seasonal content & events</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* How to Get Started */}
            <div className="rounded-lg border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-3 sm:p-4">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-medium text-amber-800">
                <ArrowRight className="h-4 w-4" />
                Complete Guide: How to Start Earning
              </h4>
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
                  {/* Regular Deals Path */}
                  <div className="rounded-lg border border-amber-200 bg-white p-3 sm:p-4">
                    <h5 className="mb-3 text-xs font-medium text-amber-800 sm:text-sm">
                      📋 Regular Deal Process
                    </h5>
                    <ol className="space-y-2 text-xs text-gray-700 sm:text-sm">
                      <li className="flex items-start gap-2">
                        <span className="min-w-[20px] flex-shrink-0 rounded-full bg-blue-100 px-1.5 py-0.5 text-center text-xs font-semibold text-blue-800 sm:min-w-[24px] sm:px-2 sm:py-1">
                          1
                        </span>
                        <span>
                          <strong>Apply for deals</strong> - We will match you
                          with the best deals
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="min-w-[20px] flex-shrink-0 rounded-full bg-blue-100 px-1.5 py-0.5 text-center text-xs font-semibold text-blue-800 sm:min-w-[24px] sm:px-2 sm:py-1">
                          2
                        </span>
                        <span>
                          <strong>Get accepted</strong> - Hotel approves your
                          application
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="min-w-[20px] flex-shrink-0 rounded-full bg-blue-100 px-1.5 py-0.5 text-center text-xs font-semibold text-blue-800 sm:min-w-[24px] sm:px-2 sm:py-1">
                          3
                        </span>
                        <span>
                          <strong>Visit hotel</strong> - Enjoy your stay &
                          create content
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="min-w-[20px] flex-shrink-0 rounded-full bg-blue-100 px-1.5 py-0.5 text-center text-xs font-semibold text-blue-800 sm:min-w-[24px] sm:px-2 sm:py-1">
                          4
                        </span>
                        <span>
                          <strong>Fulfill requirements</strong> - Post on
                          Instagram as agreed & share content link for analytics
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="min-w-[20px] flex-shrink-0 rounded-full bg-blue-100 px-1.5 py-0.5 text-center text-xs font-semibold text-blue-800 sm:min-w-[24px] sm:px-2 sm:py-1">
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
                  <div className="rounded-lg border border-green-200 bg-white p-3 sm:p-4">
                    <h5 className="mb-3 text-xs font-medium text-green-800 sm:text-sm">
                      💰 Content Licensing Setup
                    </h5>
                    <ol className="space-y-2 text-xs text-gray-700 sm:text-sm">
                      <li className="flex items-start gap-2">
                        <span
                          className={`min-w-[20px] flex-shrink-0 rounded-full px-1.5 py-0.5 text-center text-xs font-semibold sm:min-w-[24px] sm:px-2 sm:py-1 ${
                            isPaymentSetupComplete
                              ? "bg-green-100 text-green-800"
                              : isOnboardingInProgress
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {isPaymentSetupComplete
                            ? "✓"
                            : isOnboardingInProgress
                              ? "In Progress"
                              : "1"}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <span>
                              <strong>Connect bank account</strong> - Set up
                              payments to receive earnings
                            </span>
                            {!isPaymentSetupComplete &&
                              !isOnboardingInProgress && (
                                <PaymentSetupDialog
                                  influencerId={influencerId}
                                  stripeConnectAccountId={
                                    stripeConnectAccountId
                                  }
                                  onboardingCompleted={onboardingCompleted}
                                  trigger={
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="self-start text-xs sm:self-auto"
                                    >
                                      <CreditCard className="mr-1 h-3 w-3" />
                                      Set Up
                                    </Button>
                                  }
                                />
                              )}
                            {isOnboardingInProgress && (
                              <PaymentSetupDialog
                                influencerId={influencerId}
                                stripeConnectAccountId={stripeConnectAccountId}
                                onboardingCompleted={onboardingCompleted}
                                trigger={
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="self-start border-yellow-200 bg-yellow-50 text-xs text-yellow-800 hover:bg-yellow-100 sm:self-auto"
                                  >
                                    <Clock className="mr-1 h-3 w-3" />
                                    Continue Setup
                                  </Button>
                                }
                              />
                            )}
                          </div>
                          {isPaymentSetupComplete && (
                            <Badge
                              variant="secondary"
                              className="mt-1 w-fit bg-green-50 text-xs text-green-700"
                            >
                              ✓ Ready to receive payments
                            </Badge>
                          )}
                          {isOnboardingInProgress && (
                            <Badge
                              variant="secondary"
                              className="mt-1 w-fit bg-yellow-50 text-xs text-yellow-700"
                            >
                              In Progress
                            </Badge>
                          )}
                          {!isPaymentSetupComplete &&
                            !isOnboardingInProgress && (
                              <Badge
                                variant="secondary"
                                className="mt-1 w-fit bg-blue-50 text-xs text-blue-700"
                              >
                                <Clock className="mr-1 h-3 w-3" />
                                Optional - set up when ready to sell
                              </Badge>
                            )}
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="min-w-[20px] flex-shrink-0 rounded-full bg-green-100 px-1.5 py-0.5 text-center text-xs font-semibold text-green-800 sm:min-w-[24px] sm:px-2 sm:py-1">
                          2
                        </span>
                        <span>
                          <strong>Upload to marketplace</strong> - List extra
                          content for licensing
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="min-w-[20px] flex-shrink-0 rounded-full bg-green-100 px-1.5 py-0.5 text-center text-xs font-semibold text-green-800 sm:min-w-[24px] sm:px-2 sm:py-1">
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
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
