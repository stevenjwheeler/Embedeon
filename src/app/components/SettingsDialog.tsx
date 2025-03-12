"use client";

import { changeUserPassword, deleteUserAccount } from "../utils";
import { Button, Separator, Input, VStack, Box, HStack } from "@chakra-ui/react";
import {
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogRoot,
  DialogBackdrop,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { Field } from "@/components/ui/field";
import { toaster } from "@/components/ui/toaster";
import { useState } from 'react';
import ConfirmationDialog from './AccountDeleteConfirmDialog';
import TermsAndPrivacyDialog from './TermsAndPrivacyDialog';

interface FormValues {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenTerms: () => void;
  setIsLoggedIn: (isLoggedIn: boolean) => void;
}

const SettingsDialog = ({
  isOpen,
  onClose,
  onOpenTerms,
  setIsLoggedIn,
}: SettingsDialogProps) => {
  const {
    handleSubmit,
    register,
    formState: { errors },
    watch,
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isTermsAndPrivacyOpen, setIsTermsAndPrivacyOpen] = useState(false);

  const onSubmit = async (data: FormValues) => {
    if (data.newPassword !== data.confirmNewPassword) {
      toaster.create({
        title: "Passwords do not match",
        type: "error",
      });
      return;
    }

    setIsProcessing(true);

    await changeUserPassword(
      data.currentPassword, 
      data.newPassword, 
      () => {
        reset();
        onClose();
      }
    );
    
    setIsProcessing(false);
  };

  const handleDeleteAccount = async () => {
    const success = await deleteUserAccount(setIsLoggedIn);
    
    if (success) {
      onClose();
    }
  };

  return (
    <>
      <DialogRoot open={isOpen}>
        <DialogBackdrop />
        <DialogContent>
          <DialogCloseTrigger onClick={onClose} disabled={isProcessing}/>
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
          </DialogHeader>
          <Separator mb={5} />
          <DialogBody>
            <VStack align="stretch">
              <Box boxShadow={"inner"} p={5} borderRadius="lg" width="full">
                <VStack
                  gap={4}
                  align="stretch"
                  as="form"
                  onSubmit={handleSubmit(async (data) => {
                    setIsProcessing(true);
                    await onSubmit(data);
                  })}
                >
                  <Field
                    label="Current Password"
                    invalid={!!errors.currentPassword}
                    errorText={errors.currentPassword?.message}
                  >
                    <Input
                      id="currentPassword"
                      type="password"
                      placeholder="Enter current password"
                      {...register("currentPassword", {
                        required: "Current password is required",
                      })}
                    />
                  </Field>
                  <Field
                    label="New Password"
                    invalid={!!errors.newPassword}
                    errorText={errors.newPassword?.message}
                  >
                    <Input
                      id="newPassword"
                      type="password"
                      placeholder="Enter new password"
                      {...register("newPassword", {
                        required: "New password is required",
                        minLength: {
                          value: 8,
                          message: "Password must be at least 8 characters",
                        },
                      })}
                    />
                  </Field>
                  <Field
                    label="Confirm New Password"
                    invalid={!!errors.confirmNewPassword}
                    errorText={errors.confirmNewPassword?.message}
                  >
                    <Input
                      id="confirmNewPassword"
                      type="password"
                      placeholder="Confirm new password"
                      {...register("confirmNewPassword", {
                        required: "Please confirm your new password",
                        validate: (value) =>
                          value === watch("newPassword") ||
                          "Passwords do not match",
                      })}
                    />
                  </Field>
                  <Button
                    colorScheme="blue"
                    type="submit"
                    width={"200px"}
                    alignSelf={"center"}
                    loading={isProcessing}
                    loadingText="Changing password..."
                  >
                    Change Password
                  </Button>
                </VStack>
              </Box>
              <HStack justifyContent={"center"}>
                <Button
                  mt={2}
                  onClick={onOpenTerms}
                >
                  View Legal Documents
                </Button>
                <Button
                  backgroundColor={"red.600"}
                  color={"white"}
                  mt={2}
                  onClick={() => setIsConfirmOpen(true)}
                >
                  Delete Account
                </Button>
              </HStack>
            </VStack>
          </DialogBody>
        </DialogContent>
      </DialogRoot>
      <ConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDeleteAccount}
      />
      <TermsAndPrivacyDialog
        isOpen={isTermsAndPrivacyOpen}
        onClose={() => setIsTermsAndPrivacyOpen(false)}
      />
    </>
  );
};

export default SettingsDialog;
