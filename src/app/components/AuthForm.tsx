"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import {
  VStack,
  Input,
  Button,
  Box,
  Text,
  Flex,
} from "@chakra-ui/react";
import { Field } from "@/components/ui/field";
import { toaster } from "@/components/ui/toaster";
import { registerUser, loginUser, resetPasswordEmail, resendEmailConfirmation } from "../utils";
import HCaptcha from '@hcaptcha/react-hcaptcha';

interface AuthFormProps {
  isRegistering: boolean;
  onToggle: () => void;
  setIsLoggedIn: (isLoggedIn: boolean) => void;
  fetchVideos: () => void;
}

interface FormValues {
  email: string;
  password: string;
  confirmPassword?: string;
}

const AuthForm = ({
  isRegistering,
  onToggle,
  setIsLoggedIn,
  fetchVideos,
}: AuthFormProps) => {
  const {
    handleSubmit,
    register,
    formState: { errors },
    watch,
    reset,
    setError,
    trigger,
  } = useForm<FormValues>({
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [isResetProcessing, setIsResetProcessing] = useState(false);
  const [showVerificationMessage, setShowVerificationMessage] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha>(null);

  const onSubmit = async (data: FormValues) => {
    if (isRegistering && data.password !== data.confirmPassword) {
      toaster.create({
        title: "Passwords do not match",
        type: "error",
      });
      return;
    }

    // Check if captcha is completed when registering
    if (isRegistering && !captchaToken) {
      toaster.create({
        title: "Please complete the captcha",
        type: "error",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const onAuthSuccess = () => {
        setIsLoggedIn(true);
        reset();
        fetchVideos();
      };

      let success = false;

      if (isRegistering) {
        // Pass captchaToken to registerUser
        success = await registerUser(data.email, data.password, captchaToken);

        if (success) {
          setShowVerificationMessage(true);
        }
      } else {
        await loginUser(data.email, data.password, onAuthSuccess);
      }
    } catch (error: unknown) {
      // Capture the error
      const errorMessage =
        error instanceof Error ? error.message : "An unexpected error occurred";
      toaster.create({
        title: errorMessage,
        type: "error",
      });
    } finally {
      setIsProcessing(false);
      // Reset captcha after submission
      if (isRegistering && captchaRef.current) {
        captchaRef.current.resetCaptcha();
        setCaptchaToken(null);
      }
    }
  };

  const handleForgotPassword = async () => {
    const email = watch("email");

    // Validate email field before proceeding
    const isEmailValid = await trigger("email");

    if (!isEmailValid) {
      if (!email) {
        setError("email", {
          type: "manual",
          message:
            "Please enter your email address, then click 'Forgot password' again",
        });
      }
      // Validation failed, don't proceed
      return;
    }

    setIsResetProcessing(true);

    try {
      await resetPasswordEmail(email);
    } finally {
      setIsResetProcessing(false);
    }
  };

  const handleResendVerificationEmail = async () => {
    setIsResending(true);
    try {
      const email = watch("email");
      await resendEmailConfirmation(email);
    } catch (error: unknown) {
      toaster.create({
        title: "Error resending verification email",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        type: "error",
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <Box
      as="form"
      onSubmit={handleSubmit(onSubmit)}
      p={6}
      borderRadius="lg"
      width="full"
      boxShadow="inner"
    >
      {showVerificationMessage ? (
        <VStack gap={4}>
          <Text textAlign="center" color="green.500">
            Please click the link sent to your email to finish registration and
            login automatically.
            <br />
            <br />
            Once you have done so, you can close this tab.
          </Text>
          <Button
            loading={isResending}
            onClick={handleResendVerificationEmail}
            colorScheme="blue"
            size="sm"
          >
            Resend Verification Email
          </Button>
        </VStack>
      ) : (
        <VStack gap={4} width="full">
          <Field
            label="Email"
            invalid={!!errors.email}
            errorText={errors.email?.message}
          >
            <Input
              id="email"
              placeholder="Your email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Please enter a valid email address",
                },
              })}
            />
          </Field>

          <Field
            label="Password"
            invalid={!!errors.password}
            errorText={errors.password?.message}
          >
            <Input
              id="password"
              placeholder="Your password"
              type="password"
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 8,
                  message: "Password must be at least 8 characters",
                },
              })}
            />
          </Field>

          {isRegistering && (
            <>
              <Field
                label="Confirm Password"
                invalid={!!errors.confirmPassword}
                errorText={errors.confirmPassword?.message}
              >
                <Input
                  id="confirmPassword"
                  placeholder="Confirm your password"
                  type="password"
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (value) =>
                      value === watch("password") || "Passwords do not match",
                  })}
                />
              </Field>
              
              <Field
                label="Verification"
                errorText={captchaToken ? "" : "Please complete the captcha"}
              >
                <HCaptcha
                  ref={captchaRef}
                  sitekey={process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY ?? ""}
                  onVerify={(token) => {
                    setCaptchaToken(token);
                  }}
                  onExpire={() => {
                    setCaptchaToken(null);
                  }}
                  onError={(err) => {
                    console.error('hCaptcha error:', err);
                    setCaptchaToken(null);
                  }}
                />
              </Field>
            </>
          )}

          <Button
            width="full"
            colorScheme="blue"
            type="submit"
            loading={isProcessing}
            loadingText={isRegistering ? "Registering..." : "Logging in..."}
          >
            {isRegistering ? "Register" : "Login"}
          </Button>

          <Flex 
            width="full" 
            direction={{ base: "column", sm: "row" }} 
            justify="space-between"
            gap={2}
          >
            {!isRegistering && (
              <Button
                variant="outline"
                onClick={handleForgotPassword}
                loading={isResetProcessing}
                loadingText="Sending..."
                size="sm"
                width={{ base: "full", sm: "auto" }}
              >
                Forgot password
              </Button>
            )}
            <Button
              onClick={onToggle}
              type="button"
              variant="outline"
              size="sm"
              width={{ base: "full", sm: "auto" }}
              ml={{ base: 0, sm: !isRegistering ? 2 : 0 }}
              alignSelf={{ base: "stretch", sm: isRegistering ? "flex-end" : "auto" }}
            >
              {isRegistering
                ? "Login to an existing account"
                : "Register a new account"}
            </Button>
          </Flex>
        </VStack>
      )}
    </Box>
  );
};

export default AuthForm;
