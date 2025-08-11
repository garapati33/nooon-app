import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";
import { NewOrganizationMemberForm } from "./NewOrganizationMemberForm";
import { getOrganizationMemberRole } from "@/actions/organizationActions";

type NewOrganizationMemberDialogProps = {
  organizationId: string;
};

export async function NewOrganizationMemberDialog(
  props: NewOrganizationMemberDialogProps,
) {
  const { organizationId } = props;

  const [role] = await getOrganizationMemberRole({
    organizationId,
  });

  const notAllowed = role === "MEMBER";

  return (
    <Dialog>
      <DialogTrigger asChild disabled={notAllowed}>
        <Button variant="default" className="gap-2 bg-primary">
          ADD NEW ORGANIZATION MEMBER
          <PlusIcon size={20} color="white" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add member</DialogTitle>
          <DialogDescription>
            Add new member to this organization
          </DialogDescription>
        </DialogHeader>
        <NewOrganizationMemberForm
          organizationId={organizationId}
          disabled={notAllowed}
        />
      </DialogContent>
    </Dialog>
  );
}

export function NewOrganizationMemberDialogFallback() {
  return (
    <Button variant="default" className="gap-2 bg-primary md:ml-auto">
      ADD NEW ORGANIZATION MEMBER
      <PlusIcon size={20} color="white" />
    </Button>
  );
}
