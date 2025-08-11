"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ExternalLink,
  User,
  Building2,
  Calendar,
  DollarSign,
  Eye,
  Receipt,
} from "lucide-react";
import { format } from "date-fns";
import Image from "next/image";

interface ContentPurchase {
  id: string;
  createdAt: Date;
  amount: number;
  status: string;
  stripeSessionId: string | null;
  asset: {
    id: string;
    fileName: string;
    type: string;
    url: string;
    thumbnailUrl: string | null;
    deal: {
      influencer: {
        id: string;
        user: {
          name: string;
          email: string;
        };
        instagram: string | null;
        stripeConnectAccountId: string | null;
        stripeOnboardingCompleted: boolean;
      };
    };
  };
  hotel: {
    id: string;
    name: string;
  };
  payout: {
    id: string;
    status: string;
    amount: number;
    stripeTransferId: string | null;
    errorMessage: string | null;
  } | null;
}

export function PayoutManagementTable() {
  const [purchases, setPurchases] = useState<ContentPurchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPurchase, setSelectedPurchase] =
    useState<ContentPurchase | null>(null);
  const [receiptUrl, setReceiptUrl] = useState("");
  const [isMarkingPaid, setIsMarkingPaid] = useState(false);

  useEffect(() => {
    fetchPurchases();
  }, []);

  const fetchPurchases = async () => {
    try {
      const response = await fetch("/api/worker/content-purchases", {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
        },
      });
      if (response.ok) {
        const data = await response.json();
        setPurchases(data);
      }
    } catch (error) {
      console.error("Failed to fetch purchases:", error);
    } finally {
      setLoading(false);
    }
  };

  const getPayoutStatusBadge = (purchase: ContentPurchase) => {
    if (!purchase.payout || purchase.payout.status === "PENDING") {
      return <Badge variant="destructive">Not Paid</Badge>;
    }

    if (purchase.payout.status === "COMPLETED") {
      return (
        <Badge variant="outline" className="border-green-600 text-green-600">
          Paid
        </Badge>
      );
    }

    return <Badge variant="secondary">Unknown</Badge>;
  };

  const calculateInfluencerPayout = (totalAmount: number) => {
    const platformFeeRate = 0.2; // 20% platform fee
    const platformFee = totalAmount * platformFeeRate;
    return totalAmount - platformFee;
  };

  const handleMarkAsPaid = async (purchaseId: string) => {
    if (!receiptUrl.trim()) {
      alert("Please enter a payout reference or notes");
      return;
    }

    setIsMarkingPaid(true);
    try {
      const response = await fetch(
        `/api/nooon-worker/payouts/${purchaseId}/mark-paid`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            receiptUrl: receiptUrl.trim(),
          }),
        },
      );

      if (response.ok) {
        // Optimistically update the UI immediately
        setPurchases((prevPurchases) =>
          prevPurchases.map((purchase) =>
            purchase.id === purchaseId
              ? {
                  ...purchase,
                  payout: {
                    ...purchase.payout,
                    id: purchase.payout?.id || "temp-id",
                    status: "COMPLETED",
                    amount:
                      purchase.payout?.amount ||
                      calculateInfluencerPayout(purchase.amount),
                    stripeTransferId: receiptUrl.trim(),
                    errorMessage: null,
                  },
                }
              : purchase,
          ),
        );

        setReceiptUrl("");

        // Then fetch fresh data to ensure consistency
        setTimeout(() => {
          fetchPurchases();
        }, 500);

        alert("Payout marked as paid successfully!");
      } else {
        const errorData = await response.json();
        alert(`Failed to mark as paid: ${errorData.error}`);
      }
    } catch (error) {
      console.error("Failed to mark as paid:", error);
      alert("Failed to mark as paid. Please try again.");
    } finally {
      setIsMarkingPaid(false);
    }
  };

  if (loading) {
    return <div>Loading purchases...</div>;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Content</TableHead>
            <TableHead>Influencer</TableHead>
            <TableHead>Hotel</TableHead>
            <TableHead>Purchase</TableHead>
            <TableHead>Payout Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {purchases.map((purchase) => (
            <TableRow key={purchase.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-gray-100">
                    {purchase.asset.thumbnailUrl ? (
                      <Image
                        src={purchase.asset.thumbnailUrl}
                        alt={purchase.asset.fileName}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-400">
                        <Eye className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      {purchase.asset.fileName}
                    </p>
                    <p className="text-xs capitalize text-gray-500">
                      {purchase.asset.type}
                    </p>
                  </div>
                </div>
              </TableCell>

              <TableCell>
                <div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium">
                      {purchase.asset.deal.influencer.user.name}
                    </span>
                  </div>
                  {purchase.asset.deal.influencer.instagram && (
                    <p className="text-xs text-gray-500">
                      @{purchase.asset.deal.influencer.instagram}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-gray-600">
                    Payout: $
                    {calculateInfluencerPayout(purchase.amount).toFixed(2)}
                  </p>
                </div>
              </TableCell>

              <TableCell>
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-gray-400" />
                  <span className="text-sm">{purchase.hotel.name}</span>
                </div>
              </TableCell>

              <TableCell>
                <div>
                  <div className="flex items-center gap-1 text-sm font-medium">
                    <DollarSign className="h-4 w-4" />$
                    {purchase.amount.toFixed(2)}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar className="h-3 w-3" />
                    {format(new Date(purchase.createdAt), "MMM dd, yyyy")}
                  </div>
                  <Badge variant="outline" className="mt-1 text-xs">
                    {purchase.status}
                  </Badge>
                </div>
              </TableCell>

              <TableCell>
                {getPayoutStatusBadge(purchase)}
                {purchase.payout?.errorMessage && (
                  <p className="mt-1 text-xs text-red-600">
                    {purchase.payout.errorMessage}
                  </p>
                )}
              </TableCell>

              <TableCell>
                <div className="flex items-center gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedPurchase(purchase)}
                      >
                        <Eye className="mr-1 h-4 w-4" />
                        View
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Purchase Details</DialogTitle>
                        <DialogDescription>
                          Content purchase and payout information
                        </DialogDescription>
                      </DialogHeader>
                      {selectedPurchase && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <h4 className="mb-2 font-semibold">
                                Purchase Info
                              </h4>
                              <div className="space-y-1 text-sm">
                                <p>
                                  <strong>ID:</strong> {selectedPurchase.id}
                                </p>
                                <p>
                                  <strong>Amount:</strong> $
                                  {selectedPurchase.amount.toFixed(2)}
                                </p>
                                <p>
                                  <strong>Platform Fee (20%):</strong> $
                                  {(selectedPurchase.amount * 0.2).toFixed(2)}
                                </p>
                                <p>
                                  <strong>Influencer Payout:</strong> $
                                  {calculateInfluencerPayout(
                                    selectedPurchase.amount,
                                  ).toFixed(2)}
                                </p>
                                <p>
                                  <strong>Date:</strong>{" "}
                                  {format(
                                    new Date(selectedPurchase.createdAt),
                                    "PPP",
                                  )}
                                </p>
                                <p>
                                  <strong>Status:</strong>{" "}
                                  {selectedPurchase.status}
                                </p>
                                {selectedPurchase.stripeSessionId && (
                                  <p>
                                    <strong>Stripe Session:</strong>{" "}
                                    {selectedPurchase.stripeSessionId}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div>
                              <h4 className="mb-2 font-semibold">
                                Influencer Info
                              </h4>
                              <div className="space-y-1 text-sm">
                                <p>
                                  <strong>Name:</strong>{" "}
                                  {
                                    selectedPurchase.asset.deal.influencer.user
                                      .name
                                  }
                                </p>
                                <p>
                                  <strong>Email:</strong>{" "}
                                  {
                                    selectedPurchase.asset.deal.influencer.user
                                      .email
                                  }
                                </p>
                                {selectedPurchase.asset.deal.influencer
                                  .instagram && (
                                  <p>
                                    <strong>Instagram:</strong> @
                                    {
                                      selectedPurchase.asset.deal.influencer
                                        .instagram
                                    }
                                  </p>
                                )}
                                {selectedPurchase.asset.deal.influencer
                                  .stripeConnectAccountId && (
                                  <p>
                                    <strong>Stripe Connect ID:</strong>{" "}
                                    {
                                      selectedPurchase.asset.deal.influencer
                                        .stripeConnectAccountId
                                    }
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>

                          {selectedPurchase.payout && (
                            <div>
                              <h4 className="mb-2 font-semibold">
                                Payout Info
                              </h4>
                              <div className="space-y-1 text-sm">
                                <p>
                                  <strong>Payout ID:</strong>{" "}
                                  {selectedPurchase.payout.id}
                                </p>
                                <p>
                                  <strong>Status:</strong>{" "}
                                  {selectedPurchase.payout.status}
                                </p>
                                <p>
                                  <strong>Amount:</strong> $
                                  {selectedPurchase.payout.amount.toFixed(2)}
                                </p>
                                {selectedPurchase.payout.stripeTransferId && (
                                  <p>
                                    <strong>Reference:</strong>
                                    <span className="ml-1 font-mono text-sm">
                                      {selectedPurchase.payout.stripeTransferId}
                                    </span>
                                  </p>
                                )}
                                {selectedPurchase.payout.errorMessage && (
                                  <p className="text-red-600">
                                    <strong>Error:</strong>{" "}
                                    {selectedPurchase.payout.errorMessage}
                                  </p>
                                )}
                              </div>
                            </div>
                          )}

                          {(!selectedPurchase.payout ||
                            selectedPurchase.payout.status === "PENDING") && (
                            <div className="border-t pt-4">
                              <h4 className="mb-2 font-semibold">
                                Mark as Paid
                              </h4>
                              <div className="space-y-3">
                                <div>
                                  <Label htmlFor="receiptUrl">
                                    Payout Reference/Notes
                                  </Label>
                                  <Input
                                    id="receiptUrl"
                                    placeholder="e.g., Transfer ID: tr_1234567890, or manual bank transfer ref"
                                    value={receiptUrl}
                                    onChange={(e) =>
                                      setReceiptUrl(e.target.value)
                                    }
                                  />
                                  <p className="mt-1 text-xs text-gray-500">
                                    Enter a reference (Stripe Transfer ID, bank
                                    transfer reference, etc.)
                                  </p>
                                </div>
                                <Button
                                  onClick={() =>
                                    handleMarkAsPaid(selectedPurchase.id)
                                  }
                                  disabled={isMarkingPaid || !receiptUrl.trim()}
                                  className="w-full"
                                >
                                  {isMarkingPaid
                                    ? "Marking as Paid..."
                                    : "Mark as Paid"}
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>

                  {(!purchase.payout ||
                    purchase.payout.status === "PENDING") && (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-green-600 text-green-600 hover:bg-green-50"
                          onClick={() => setSelectedPurchase(purchase)}
                        >
                          <Receipt className="mr-1 h-4 w-4" />
                          Mark as Paid
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>Mark Payout as Paid</DialogTitle>
                          <DialogDescription>
                            Enter a reference or notes after processing the
                            payout manually
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <p className="text-sm">
                              <strong>Purchase:</strong> $
                              {purchase.amount.toFixed(2)}
                            </p>
                            <p className="text-sm">
                              <strong>Influencer Payout:</strong> $
                              {calculateInfluencerPayout(
                                purchase.amount,
                              ).toFixed(2)}
                            </p>
                            <p className="text-sm">
                              <strong>Influencer:</strong>{" "}
                              {purchase.asset.deal.influencer.user.name}
                            </p>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <Label htmlFor="quickReceiptUrl">
                                Payout Reference/Notes
                              </Label>
                              <Input
                                id="quickReceiptUrl"
                                placeholder="e.g., Transfer ID: tr_1234567890, or manual bank transfer ref"
                                value={receiptUrl}
                                onChange={(e) => setReceiptUrl(e.target.value)}
                              />
                            </div>
                            <Button
                              onClick={() => handleMarkAsPaid(purchase.id)}
                              disabled={isMarkingPaid || !receiptUrl.trim()}
                              className="w-full"
                            >
                              {isMarkingPaid
                                ? "Marking as Paid..."
                                : "Mark as Paid"}
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}

                  {purchase.stripeSessionId && (
                    <Button variant="outline" size="sm" asChild>
                      <a
                        href={`https://dashboard.stripe.com/payments/${purchase.stripeSessionId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="mr-1 h-4 w-4" />
                        Stripe
                      </a>
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {purchases.length === 0 && (
        <div className="py-8 text-center text-gray-500">
          No content purchases found
        </div>
      )}
    </>
  );
}
