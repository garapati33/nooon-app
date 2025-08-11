"use client";

import { useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";
import ChangePasswordForm from "./ChangePasswordForm";
import ChangeNameForm from "./ChangeNameForm";
import CompleteSignUpForm from "./CompleteSignUpForm";

type Props = {
  name?: string;
};

export default function ChangePassword({ name }: Props) {
  const params = useSearchParams();
  const router = useRouter();

  const closeModal = (forceClose?: boolean) => {
    // If user is completing profile, do not allow to close the modal
    if (type === "complete-signup" && !forceClose) return;
    // Close modal by clearing search params
    router.replace(window.location.pathname);
  };

  const { title, description, form, type } = useMemo(() => {
    const param = params.get("settings");

    if (param === "password") {
      return {
        title: "Change your password",
        description: "Your password should be at least 8 characters long.",
        form: <ChangePasswordForm closeModal={closeModal} />,
        type: param,
      };
    }

    if (param === "profile") {
      return {
        title: "Change your name",
        description: "Other users will see this name",
        form: <ChangeNameForm closeModal={closeModal} name={name} />,
        type: param,
      };
    }

    if (param === "complete-signup") {
      return {
        title: "Complete your profile",
        description: "by selecting your name and password",
        form: <CompleteSignUpForm closeModal={() => closeModal(true)} />,
        type: param,
      };
    }

    return {
      title: "",
      description: "",
      form: null,
      type: param,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, closeModal]);

  return (
    <Dialog open={form !== null} onOpenChange={closeModal}>
      <DialogContent
        className="sm:max-w-[425px]"
        hideCloseButton={type === "complete-signup"}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <DialogDescription>{description}</DialogDescription>
        {form}
      </DialogContent>
    </Dialog>
  );
}
