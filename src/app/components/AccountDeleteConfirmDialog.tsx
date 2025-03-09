"use client";

import { useState, useEffect } from "react";
import { Button, VStack, Text, Separator } from "@chakra-ui/react";
import {
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogBackdrop,
} from "@/components/ui/dialog";

const ConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) => {
  const [countdown, setCountdown] = useState(10);
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCountdown(10);
      setIsButtonDisabled(true);
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev === 1) {
            clearInterval(interval);
            setIsButtonDisabled(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  return (
    <DialogRoot open={isOpen}>
      <DialogBackdrop />
      <DialogContent>
        <DialogCloseTrigger onClick={onClose} disabled={isDeleting}/>
        <DialogHeader>
          <DialogTitle>Confirm Account Deletion</DialogTitle>
        </DialogHeader>
        <Separator />
        <DialogBody>
          <VStack gap={4} p={4} align="stretch">
            <Text>
              Warning! You are about to delete your ENTIRE account!<br />
              This includes all uploaded videos and generated embeds.<br /><br />
              Any data associated with your account will be permanently deleted, and all embeds will cease to function.<br /><br />
              All uploaded content will be inaccessible if linked on Patreon.<br /><br />
              <b>Are you absolutely sure you want to proceed?</b>
            </Text>
          </VStack>
        </DialogBody>
        <DialogFooter>
          <Button onClick={onClose} disabled={isDeleting}>Cancel</Button>
          <Button
            backgroundColor={"red.600"}
            color="white"
            onClick={() => { setIsDeleting(true); onConfirm(); }}
            ml={3}
            disabled={isButtonDisabled}
            loading={isDeleting}
            loadingText="Deleting..."
          >
            {isButtonDisabled ? `Delete will unlock in ${countdown} seconds...` : "Confirm and delete account"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
};

export default ConfirmationDialog;