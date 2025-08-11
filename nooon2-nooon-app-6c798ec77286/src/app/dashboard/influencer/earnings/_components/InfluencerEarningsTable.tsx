"use client";

import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Calendar, DollarSign, Eye, Building2, ImageIcon } from "lucide-react";
import { format } from "date-fns";
import Image from "next/image";

interface ContentPurchase {
  id: string;
  createdAt: Date;
  amount: number;
  status: string;
  asset: {
    id: string;
    fileName: string;
    type: string;
    url: string;
    thumbnailUrl: string | null;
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
    createdAt: Date;
  } | null;
}

interface InfluencerEarningsTableProps {
  influencerId: string;
}

export function InfluencerEarningsTable({
  influencerId,
}: InfluencerEarningsTableProps) {
  const [purchases, setPurchases] = useState<ContentPurchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEarnings: 0,
    pendingPayouts: 0,
    completedPayouts: 0,
    totalSales: 0,
  });

  const fetchEarnings = useCallback(async () => {
    try {
      const response = await fetch(`/api/influencers/${influencerId}/earnings`);
      if (response.ok) {
        const data = await response.json();
        setPurchases(data.purchases);
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Failed to fetch earnings:", error);
    } finally {
      setLoading(false);
    }
  }, [influencerId]);

  useEffect(() => {
    fetchEarnings();
  }, [fetchEarnings]);

  const getPayoutStatusBadge = (purchase: ContentPurchase) => {
    if (!purchase.payout) {
      return <Badge variant="secondary">No Payout</Badge>;
    }

    switch (purchase.payout.status) {
      case "PENDING":
        return (
          <Badge
            variant="outline"
            className="border-yellow-600 text-yellow-600"
          >
            Pending
          </Badge>
        );
      case "COMPLETED":
        return (
          <Badge variant="outline" className="border-green-600 text-green-600">
            Paid
          </Badge>
        );
      case "FAILED":
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const calculateInfluencerEarning = (totalAmount: number) => {
    const platformFeeRate = 0.2; // 20% platform fee
    return totalAmount * (1 - platformFeeRate);
  };

  if (loading) {
    return <div>Loading earnings...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-lg border bg-white p-6">
          <div className="flex items-center">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <h3 className="ml-2 text-sm font-medium">Total Earnings</h3>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold">
              ${stats.totalEarnings.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-white p-6">
          <div className="flex items-center">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <h3 className="ml-2 text-sm font-medium">Pending Payouts</h3>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold">
              ${stats.pendingPayouts.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-white p-6">
          <div className="flex items-center">
            <DollarSign className="h-4 w-4 text-green-600" />
            <h3 className="ml-2 text-sm font-medium">Paid Out</h3>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-green-600">
              ${stats.completedPayouts.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-white p-6">
          <div className="flex items-center">
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
            <h3 className="ml-2 text-sm font-medium">Total Sales</h3>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold">{stats.totalSales}</div>
          </div>
        </div>
      </div>

      {/* Earnings Table */}
      <div className="rounded-lg border bg-white">
        <div className="border-b px-6 py-4">
          <h3 className="text-lg font-semibold">Content Sales</h3>
          <p className="text-sm text-muted-foreground">
            Your content purchases and payout status
          </p>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Content</TableHead>
              <TableHead>Hotel</TableHead>
              <TableHead>Sale Details</TableHead>
              <TableHead>Your Earnings</TableHead>
              <TableHead>Payout Status</TableHead>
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
                  <div>
                    <div className="text-sm font-medium text-green-600">
                      ${calculateInfluencerEarning(purchase.amount).toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-500">
                      (80% of ${purchase.amount.toFixed(2)})
                    </div>
                  </div>
                </TableCell>

                <TableCell>
                  <div>
                    {getPayoutStatusBadge(purchase)}
                    {purchase.payout?.createdAt && (
                      <div className="mt-1 text-xs text-gray-500">
                        {format(new Date(purchase.payout.createdAt), "MMM dd")}
                      </div>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {purchases.length === 0 && (
          <div className="py-8 text-center text-gray-500">
            <ImageIcon className="mx-auto mb-4 h-12 w-12 text-gray-300" />
            <h3 className="mb-2 text-lg font-medium">No content sales yet</h3>
            <p className="text-sm">
              When hotels purchase your content, you&apos;ll see the sales and
              earnings here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
