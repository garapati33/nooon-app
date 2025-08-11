import React from "react";
import { Button } from "../../../components/ui/button";

interface LoadMoreMessageProps {
  chatId: string;
  hotelId: string;
  onLoadMore: () => Promise<void>;
  hasMore: boolean;
}

export default function LoadMoreMessage({
  onLoadMore,
  hasMore,
}: LoadMoreMessageProps) {
  if (!hasMore) return null;

  return (
    <Button variant={"outline"} className="w-fit" onClick={onLoadMore}>
      Load More
    </Button>
  );
}
