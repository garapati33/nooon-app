"use client";

import { Button } from "@/components/ui/button";
import {
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination";
import { cn } from "@/lib/common/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
};

export default function Pagination(props: PaginationProps) {
  const { currentPage, totalPages } = props;
  const searchParams = useSearchParams();
  const router = useRouter();

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    router.push("?" + params.toString());
  };

  const generatePaginationLinks = () => {
    const paginationLinks = [];
    const leftEllipsis = currentPage > 2;
    const rightEllipsis = currentPage < totalPages - 1;

    for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
      if (
        pageNumber === 1 ||
        pageNumber === totalPages ||
        (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
      ) {
        paginationLinks.push(
          <PaginationLink
            className="cursor-pointer"
            key={pageNumber}
            onClick={() => handlePageChange(pageNumber)}
            isActive={currentPage === pageNumber}
          >
            {pageNumber}
          </PaginationLink>,
        );
      }
    }

    if (leftEllipsis) {
      paginationLinks.splice(1, 0, <PaginationEllipsis key="left" />);
    }
    if (rightEllipsis && currentPage < totalPages - 2) {
      paginationLinks.splice(
        paginationLinks.length - 1,
        0,
        <PaginationEllipsis key="right" />,
      );
    }

    return paginationLinks;
  };

  return (
    <PaginationContent>
      <PaginationItem>
        <Button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          variant="outline"
          className={cn("border-none", currentPage <= 1 && "opacity-30")}
        >
          <ChevronLeft />
        </Button>
      </PaginationItem>
      {generatePaginationLinks()}
      <PaginationItem>
        <Button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          variant="outline"
          className={cn(
            "border-none",
            currentPage === totalPages && "opacity-30",
          )}
        >
          <ChevronRight />
        </Button>
      </PaginationItem>
    </PaginationContent>
  );
}
