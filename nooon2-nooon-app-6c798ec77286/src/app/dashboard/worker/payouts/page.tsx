import { Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CreditCard,
  Clock,
  CheckCircle,
  XCircle,
  DollarSign,
  Search,
  Filter,
  ExternalLink,
  User,
  Building2,
} from "lucide-react";
import { PayoutManagementTable } from "@/components/nooon-worker/PayoutManagementTable";
import { getPayoutStatistics } from "@/actions/nooon-worker/payoutActions";

export default async function PayoutManagementPage() {
  const stats = await getPayoutStatistics();

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Payout Management
          </h1>
          <p className="text-muted-foreground">
            Manage content purchase payouts to influencers
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Payouts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by influencer name or hotel..."
                  className="pl-8"
                />
              </div>
            </div>
            <Select>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Payout Table */}
      <Card>
        <CardHeader>
          <CardTitle>Content Purchase Payouts</CardTitle>
          <p className="text-sm text-muted-foreground">
            All content purchases requiring payout processing
          </p>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div>Loading payouts...</div>}>
            <PayoutManagementTable />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
