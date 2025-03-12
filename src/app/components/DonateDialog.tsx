"use client";

import {
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogBackdrop,
} from "@/components/ui/dialog";
import { Text, Separator } from "@chakra-ui/react";

const DonateDialog = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  return (
    <DialogRoot open={isOpen}>
      <DialogBackdrop />
      <DialogContent>
        <DialogCloseTrigger onClick={onClose} />
        <DialogHeader>
          <DialogTitle>Donate</DialogTitle>
        </DialogHeader>
        <Separator />
        <DialogBody>
          <Text mb={4}>
            If you like this project and want to support it, you can donate
            using the following methods:
          </Text>
        </DialogBody>
      </DialogContent>
    </DialogRoot>
  );
};

export default DonateDialog;
