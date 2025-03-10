"use client";

import { useState } from "react";
import axios from "axios";
import {
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogBackdrop,
} from "@/components/ui/dialog";
import {
  VStack,
  Button,
  Box,
  Separator,
  Input,
  Textarea,
  Text,
  Link,
  Alert,
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import { toaster } from "@/components/ui/toaster";
import { Field } from "@/components/ui/field";

interface ReportEmbedDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenTerms: () => void;
}

interface FormValues {
  embedLink: string;
  reason: string;
  email: string;
}

const ReportEmbedDialog = ({
  isOpen,
  onClose,
  onOpenTerms,
}: ReportEmbedDialogProps) => {
  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      embedLink: "",
      reason: "",
      email: "",
    },
  });

  const [isProcessing, setIsProcessing] = useState(false);

  const onSubmit = async (data: FormValues) => {
    setIsProcessing(true);

    try {
      await axios.post("/api/report-embed", data);

      toaster.create({
        title: "Report submitted successfully.",
        type: "success",
      });

      reset();
      onClose();
    } catch (error: unknown) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.error
          ? error.response.data.error
          : "An unexpected error occurred";
      toaster.create({
        title: errorMessage,
        type: "error",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <DialogRoot open={isOpen}>
      <DialogBackdrop />
      <DialogContent>
        <DialogCloseTrigger onClick={onClose} />
        <DialogHeader>
          <DialogTitle>Report Content</DialogTitle>
        </DialogHeader>
        <Separator />
        <DialogBody>
          <Text fontSize="sm" mt={2}>
            This form is used to report content hosted on Embedeon.
            <br />
            Please fill in as much information as possible to help us
            investigate the report.
            <br />
            <br />
            It is highly recommended that you review our{" "}
            <Link color="blue.500" onClick={onOpenTerms}>
              Terms of Service
            </Link>{" "}
            to ensure that the content you are reporting violates our policies
            before submitting a report.
          </Text>
          <Box
            as="form"
            onSubmit={handleSubmit(onSubmit)}
            p={6}
            mt={4}
            borderRadius="xl"
            width="full"
            boxShadow={"inner"}
          >
            <VStack gap={4} width="full">
              <Field
                label="Embed or Link"
                invalid={!!errors.embedLink}
                errorText={errors.embedLink?.message}
              >
                <Textarea
                  placeholder="Enter the embed or link to the content you wish to report"
                  {...register("embedLink", {
                    required: "Embed or link is required",
                  })}
                />
              </Field>
              <Field
                label="Reason"
                invalid={!!errors.reason}
                errorText={errors.reason?.message}
              >
                <Textarea
                  placeholder="Enter the reason for reporting"
                  {...register("reason", {
                    required: "Reason is required",
                  })}
                />
              </Field>
              <Field
                label="Email"
                invalid={!!errors.email}
                errorText={errors.email?.message}
              >
                <Input
                  placeholder="Enter your email address"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Please enter a valid email address",
                    },
                  })}
                />
              </Field>
              <Button
                width="full"
                colorScheme="red"
                type="submit"
                loading={isProcessing}
                loadingText="Submitting..."
              >
                Submit Report
              </Button>
            </VStack>
          </Box>
          <Alert.Root
            status="warning"
            variant="subtle"
            size="sm"
            flexDirection="row"
            alignItems="center"
            justifyContent="center"
            mt={4}
          >
            <Alert.Indicator />
            <Alert.Title>
              Legal and consensual adult content is allowed on Embedeon, as long as it complies with our{" "}
              <Link color="blue.500" onClick={onOpenTerms}>
                Terms of Service
              </Link>{"."} Please only report content that violates our policies or is otherwise immoral.
            </Alert.Title>
          </Alert.Root>
        </DialogBody>
      </DialogContent>
    </DialogRoot>
  );
};

export default ReportEmbedDialog;
