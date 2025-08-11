import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AddNewWorker } from "@/features/workers/components/AddNewWorker";
import React from "react";
import { Suspense } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkerTable } from "./_components/WorkerTable";

export default function WorkersListPage() {
  return (
    <>
      <div className="flex justify-end">
        <AddNewWorker />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>View All Workers</CardTitle>
          <CardDescription className="text-balance leading-relaxed">
            View and manage all nooon workers who have access to the platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<TableLoading />}>
            <WorkerTable />
          </Suspense>
        </CardContent>
      </Card>
    </>
  );
}

function TableLoading() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden md:table-cell">Image</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell colSpan={6}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={6}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={6}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={6}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={6}>
            <Skeleton className="h-6 w-full md:h-20" />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
