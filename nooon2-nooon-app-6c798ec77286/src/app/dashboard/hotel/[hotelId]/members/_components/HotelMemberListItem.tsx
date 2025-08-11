"use client";

import {
  ListPossibleHotelMembersType,
  addHotelMemberAction,
} from "@/actions/hotel/hotelMembershipActions";
import { useServerAction } from "zsa-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/common/getInitials";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

type HotelMemberListItemProps = {
  member: ListPossibleHotelMembersType[0];
  hotelId: string;
};

export function HotelMemberListItem(props: HotelMemberListItemProps) {
  const { member, hotelId } = props;

  const { execute: executeAddHotelMember, isPending } = useServerAction(
    addHotelMemberAction,
    {
      onSuccess: () => {
        return toast.success("New user added.");
      },
      onError: ({ err }) => {
        return toast.error(`Failed to invite user. Reason: ${err.message}`);
      },
    },
  );

  const onAddMember = async () => {
    return await executeAddHotelMember({
      hotelId,
      userId: member.userId,
    });
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Avatar>
          <AvatarImage src={member.user.user.avatarUrl} />
          <AvatarFallback>{getInitials(member.user.user.name)}</AvatarFallback>
        </Avatar>
        {member.user.user.name}
      </div>
      <Button
        onClick={onAddMember}
        disabled={isPending}
        variant="outline"
        className="gap-2"
      >
        {isPending ? "ADDING..." : "ADD"}
        <Plus />
      </Button>
    </div>
  );
}
