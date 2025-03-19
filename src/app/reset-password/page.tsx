"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Flex, 
  Heading, 
  Text, 
  VStack, 
  HStack,
  Card, 
  CardBody, 
  CardHeader, 
  Separator, 
  Button, 
  Input,
} from "@chakra-ui/react";
import { Toaster } from "@/components/ui/toaster";
import { toaster } from "@/components/ui/toaster";
import { Field } from "@/components/ui/field";
import { completePasswordReset, validateResetToken } from "@/app/utils";
import { useForm } from "react-hook-form";

interface ResetPasswordForm {
  password: string;
  confirmPassword: string;
}

export default function ResetPassword() {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isTokenValid, setIsTokenValid] = useState<boolean | null>(null);
  
  const {
    handleSubmit,
    register,
    formState: { errors },
    watch
  } = useForm<ResetPasswordForm>({
    defaultValues: {
      password: "",
      confirmPassword: ""
    }
  });

  // Validate the reset token when the page loads
  useEffect(() => {
    const checkToken = async () => {
      const isValid = await validateResetToken();
      setIsTokenValid(isValid);
    };

    checkToken();
  }, []);

  const onSubmit = async (data: ResetPasswordForm) => {
    if (data.password !== data.confirmPassword) {
      toaster.create({
        title: "Passwords do not match",
        type: "error"
      });
      return;
    }

    setIsProcessing(true);

    try {
      await completePasswordReset(data.password, () => {
        // Redirect to homepage after a short delay
        setTimeout(() => {
          router.push("/");
        }, 2000);
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Flex
      height="100vh"
      alignItems="center"
      justifyContent="center"
      padding={5}
      py={8}
      overflow="auto"
    >
      <Toaster />
      <Card.Root maxW="lg" w="full" shadow="xl">
        <CardHeader>
          <HStack>
            <Heading as="h1" size="xl">
              Reset Password
              <Text fontSize="xs" color="gray.500">
                Embedeon - A free service by OasisLab
              </Text>
            </Heading>
          </HStack>
        </CardHeader>
        <Separator mt={5} />
        <CardBody>
          <VStack gap={6} width="full">
            {isTokenValid === null ? (
              <Text>Validating your reset link...</Text>
            ) : isTokenValid === false ? (
              <VStack gap={4}>
                <Text color="red.500">
                  This password reset link is invalid or has expired.
                </Text>
                <Button onClick={() => router.push("/")} colorScheme="blue">
                  Return to Login
                </Button>
              </VStack>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} style={{ width: '100%' }}>
                <VStack gap={4} width="full">
                  <Text>Please enter your new password below:</Text>
                  
                  <Field
                    label="New Password"
                    invalid={!!errors.password}
                    errorText={errors.password?.message}
                  >
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter new password"
                      {...register("password", {
                        required: "Password is required",
                        minLength: {
                          value: 8,
                          message: "Password must be at least 8 characters",
                        },
                      })}
                    />
                  </Field>
                  
                  <Field
                    label="Confirm Password"
                    invalid={!!errors.confirmPassword}
                    errorText={errors.confirmPassword?.message}
                  >
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Confirm new password"
                      {...register("confirmPassword", {
                        required: "Please confirm your password",
                        validate: (value) =>
                          value === watch("password") || "Passwords do not match",
                      })}
                    />
                  </Field>
                  
                  <Button
                    colorScheme="blue"
                    type="submit"
                    width="full"
                    loading={isProcessing}
                    loadingText="Resetting password..."
                    mt={4}
                  >
                    Reset Password
                  </Button>
                </VStack>
              </form>
            )}
          </VStack>
        </CardBody>
      </Card.Root>
    </Flex>
  );
}