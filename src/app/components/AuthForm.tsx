"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  VStack,
  Input,
  Button,
  Text,
  Box,
  HStack,
  Alert,
} from "@chakra-ui/react";
import { Field } from "@/components/ui/field";
import { toaster } from "@/components/ui/toaster";
import { registerUser, loginUser } from "../utils";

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
  } = useForm<FormValues>({
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const [isProcessing, setIsProcessing] = useState(false);

  const onSubmit = async (data: FormValues) => {
    if (isRegistering && data.password !== data.confirmPassword) {
      toaster.create({
        title: "Passwords do not match",
        type: "error",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const onAuthSuccess = () => {
        setIsLoggedIn(true);
        fetchVideos();
      };

      let success = false;

      if (isRegistering) {
        success = await registerUser(data.email, data.password, onAuthSuccess);

        if (success) {
          reset();
        }
      } else {
        success = await loginUser(data.email, data.password, onAuthSuccess);
      }
    } catch {
      toaster.create({
        title: "An unexpected error occurred",
        type: "error",
      });
    } finally {
      setIsProcessing(false);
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

        <HStack mt={2}>
          {!isRegistering && (
            <Text fontSize="sm" color="gray.500">
              <Button type="button" disabled={true}>
                <VStack gap={0}>
                  <Text mb={-2}>Forgot password</Text>
                  <Text fontSize="xs" color="gray.400">
                    (Currently unavailable)
                  </Text>
                </VStack>
              </Button>
            </Text>
          )}
          <Text fontSize="sm">
            <Button onClick={onToggle} type="button">
              {isRegistering
                ? "Login to an existing account"
                : "Register a new account"}
            </Button>
          </Text>
        </HStack>
        {!isRegistering && (
          <Alert.Root
            status="warning"
            variant="subtle"
            size="sm"
            flexDirection="row"
            alignItems="center"
            justifyContent="center"
          >
            <Alert.Indicator />
            <Alert.Title>
              The forgot password feature is currently unavailable due to issues
              with the email service provider. We are working on a fix and will
              re-enable when it is resolved. Thank you for your patience.
            </Alert.Title>
          </Alert.Root>
        )}
      </VStack>
    </Box>
  );
};

export default AuthForm;
