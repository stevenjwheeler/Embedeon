"use client";

import { useState } from "react";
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
  Tabs,
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import { toaster } from "@/components/ui/toaster";
import { Field } from "@/components/ui/field";
import { submitReport, submitFeedback } from "@/app/utils/report";

interface ReportEmbedDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenTerms: () => void;
}

interface ReportFormValues {
  embedLink: string;
  reason: string;
  email: string;
}

interface FeedbackFormValues {
  feedbackType: string;
  message: string;
  email: string;
}

const ReportEmbedDialog = ({
  isOpen,
  onClose,
  onOpenTerms,
}: ReportEmbedDialogProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Form for content reporting
  const {
    handleSubmit: handleReportSubmit,
    register: registerReport,
    formState: { errors: reportErrors },
    reset: resetReport,
  } = useForm<ReportFormValues>({
    defaultValues: {
      embedLink: "",
      reason: "",
      email: "",
    },
  });
  
  // Form for service feedback
  const {
    handleSubmit: handleFeedbackSubmit,
    register: registerFeedback,
    formState: { errors: feedbackErrors },
    reset: resetFeedback,
  } = useForm<FeedbackFormValues>({
    defaultValues: {
      feedbackType: "feedback",
      message: "",
      email: "",
    },
  });

  const onSubmitReport = async (data: ReportFormValues) => {
    setIsProcessing(true);

    try {
      const success = await submitReport(data);

      if (success) {
        resetReport();
        onClose();
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      toaster.create({
        title: errorMessage,
        type: "error",
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  const onSubmitFeedback = async (data: FeedbackFormValues) => {
    setIsProcessing(true);

    try {
      const success = await submitFeedback(data);

      if (success) {
        resetFeedback();
        onClose();
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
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
          <DialogTitle>Help & Support</DialogTitle>
        </DialogHeader>
        <Separator />
        <DialogBody>
          <Tabs.Root defaultValue="report">
            <Tabs.List>
              <Tabs.Trigger value="report">Report Content</Tabs.Trigger>
              <Tabs.Trigger value="feedback">Report Issue or give Feedback</Tabs.Trigger>
            </Tabs.List>
            
            <Tabs.Content value="report">
              <Text fontSize="sm" mb={4}>
                This form is to report content hosted on Embedeon.
                Please fill in as much information as possible to help us
                investigate the report.
                <br /><br />
                It is highly recommended that you review our{" "}
                <Link color="blue.500" onClick={onOpenTerms}>
                  Terms of Service
                </Link>{" "}
                to ensure that the content you are reporting violates our policies
                before submitting a report.
              </Text>
              
              <Box
                as="form"
                onSubmit={handleReportSubmit(onSubmitReport)}
                p={6}
                borderRadius="xl"
                width="full"
                boxShadow={"inner"}
              >
                <VStack gap={4} width="full">
                  <Field
                    label="Embed or Link"
                    invalid={!!reportErrors.embedLink}
                    errorText={reportErrors.embedLink?.message}
                  >
                    <Textarea
                      placeholder="Enter the embed or link to the content you wish to report"
                      {...registerReport("embedLink", {
                        required: "Embed or link is required",
                      })}
                    />
                  </Field>
                  <Field
                    label="Reason"
                    invalid={!!reportErrors.reason}
                    errorText={reportErrors.reason?.message}
                  >
                    <Textarea
                      placeholder="Please enter the reason for reporting"
                      {...registerReport("reason", {
                        required: "Reason is required",
                      })}
                    />
                  </Field>
                  <Field
                    label="Email"
                    invalid={!!reportErrors.email}
                    errorText={reportErrors.email?.message}
                  >
                    <Input
                      placeholder="Enter your email address"
                      {...registerReport("email", {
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
            </Tabs.Content>
            
            <Tabs.Content value="feedback">
              <Text fontSize="sm" mb={4}>
                This form is for reporting issues with the Embedeon service or providing feedback.
                We appreciate your input to help us improve the platform.
                <br /><br />
                For more information about Embedeon, please review our{" "}
                <Link color="blue.500" onClick={onOpenTerms}>
                  Terms of Service
                </Link>.
              </Text>
              
              <Box
                as="form"
                onSubmit={handleFeedbackSubmit(onSubmitFeedback)}
                p={6}
                borderRadius="xl"
                width="full"
                boxShadow={"inner"}
              >
                <VStack gap={4} width="full">
                  <Field
                    label="Feedback Type"
                    invalid={!!feedbackErrors.feedbackType}
                    errorText={feedbackErrors.feedbackType?.message}
                  >
                    <select
                      {...registerFeedback("feedbackType", {
                        required: "Please select a feedback type",
                      })}
                      style={{
                        width: "100%",
                        padding: "0.5rem",
                        borderRadius: "0.375rem",
                        borderColor: "#E2E8F0",
                      }}
                    >
                      <option value="feedback">General Feedback</option>
                      <option value="bug">Bug Report</option>
                      <option value="feature">Feature Request</option>
                      <option value="question">Question</option>
                    </select>
                  </Field>
                  <Field
                    label="Message"
                    invalid={!!feedbackErrors.message}
                    errorText={feedbackErrors.message?.message}
                  >
                    <Textarea
                      placeholder="Please describe your feedback, issue, or question"
                      {...registerFeedback("message", {
                        required: "Message is required",
                      })}
                    />
                  </Field>
                  <Field
                    label="Email"
                    invalid={!!feedbackErrors.email}
                    errorText={feedbackErrors.email?.message}
                  >
                    <Input
                      placeholder="Enter your email address"
                      {...registerFeedback("email", {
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
                    colorScheme="blue"
                    type="submit"
                    loading={isProcessing}
                    loadingText="Submitting..."
                  >
                    Submit Feedback
                  </Button>
                </VStack>
              </Box>
            </Tabs.Content>
          </Tabs.Root>
        </DialogBody>
      </DialogContent>
    </DialogRoot>
  );
};

export default ReportEmbedDialog;
