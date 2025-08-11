import { Button, buttonVariants } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { HotelMemberListItem } from "./HotelMemberListItem";
import { ScrollArea } from "@/components/ui/scroll-area";
import { listPossibleHotelMembers } from "@/actions/hotel/hotelMembershipActions";

type NewMemberDialogProps = {
  hotelId: string;
};

export async function NewMemberDialog(props: NewMemberDialogProps) {
  const { hotelId } = props;

  const [members, error] = await listPossibleHotelMembers({
    hotelId,
  });

  if (!members || error) return null;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="default" className="gap-2 bg-primary md:ml-auto">
          ADD NEW HOTEL MEMBER
          <PlusIcon size={20} color="white" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle>Add member</DialogTitle>
          <DialogDescription>
            Add new member to this hotel from your organization
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[400px] w-full rounded-md border p-4">
          {members.map((member) => (
            <HotelMemberListItem
              member={member}
              key={member.userId}
              hotelId={hotelId}
            />
          ))}
          {members.length === 0 && (
            <div className="p-10">
              <p className="text-center text-gray-500">
                No members found. Make sure that you have added them to your
                organization.
              </p>
            </div>
          )}
        </ScrollArea>
        <DialogFooter>
          <DialogClose className={buttonVariants({ variant: "ghost" })}>
            Close
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
