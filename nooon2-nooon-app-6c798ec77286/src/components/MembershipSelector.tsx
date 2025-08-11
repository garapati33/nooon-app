import { ListHotelMembersType } from "@/actions/hotel/hotelMembershipActions";
import { ListOrganizationMembersType } from "@/app/dashboard/organization/[organizationId]/members/_actions/list-organization-members";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MembershipRole } from "@prisma/client";

type MembershipSelectorProps = {
  member:
    | ListHotelMembersType["members"][0]
    | ListOrganizationMembersType["members"][0];
  onSelectRole: (role: MembershipRole) => void;
  disabled: boolean;
};

export function MembershipSelector(props: MembershipSelectorProps) {
  const { member, onSelectRole, disabled } = props;

  return (
    <Select
      value={member.role}
      disabled={disabled}
      onValueChange={(role: MembershipRole) => onSelectRole(role)}
    >
      <SelectTrigger className="w-[120px]">
        <SelectValue placeholder={member.role} />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Roles</SelectLabel>
          <SelectItem value={MembershipRole.ADMIN}>Admin</SelectItem>
          <SelectItem value={MembershipRole.MEMBER}>Member</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
