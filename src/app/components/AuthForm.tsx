"use client";

import axios from "axios";
import { VStack, Input, Button, Text, Box } from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import { Field } from "@/components/ui/field";
import { toaster } from "@/components/ui/toaster";
import { useState } from "react";

interface AuthFormProps {
  isRegistering: boolean;
  onToggle: () => void;
  setIsLoggedIn: (isLoggedIn: boolean) => void;
  fetchVideos: () => void;
}

interface FormValues {
  username: string;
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
      username: "",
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
      if (isRegistering) {
        // Register new user
        const registerResponse = await axios.post("/api/register", {
          username: data.username,
          email: data.email,
          password: data.password,
        });
        toaster.create({
          title: registerResponse.data.message,
          type: "success",
        });

        // Automatically log in the user after successful registration
        const loginResponse = await axios.post("/api/login", {
          username: data.username,
          password: data.password,
        });

        if (loginResponse.data.token) {
          // Store the token in local storage
          localStorage.setItem("token", loginResponse.data.token);
          // Set logged in state
          setIsLoggedIn(true);
          fetchVideos();
        } else {
          toaster.create({
            title: "An unexpected error occurred",
            type: "error",
          });
        }

        reset();
      } else {
        // Log in existing user
        const loginResponse = await axios.post("/api/login", {
          username: data.username,
          password: data.password,
        });

        if (loginResponse.data.token) {
          // Store the token in local storage
          localStorage.setItem("token", loginResponse.data.token);
          // Set logged in state
          setIsLoggedIn(true);
          fetchVideos();
        } else {
          toaster.create({
            title: "An unexpected error occurred",
            type: "error",
          });
        }
      }
    } catch (error: unknown) {
      // Extract the error message from the response
      const errorMessage = axios.isAxiosError(error) && error.response?.data?.error 
        ? error.response.data.error 
        : 'An unexpected error occurred';
      toaster.create({
        title: errorMessage,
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
        {isRegistering && (
          <>
            <Field
              label="Email"
              invalid={!!errors.email}
              errorText={errors.email?.message}
            >
              <Input
                id="email"
                placeholder="Your email"
                {...register("email", {
                  required: isRegistering ? "Email is required" : false,
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Please enter a valid email address",
                  },
                })}
              />
            </Field>
          </>
        )}

        <Field
          label="Username"
          invalid={!!errors.username}
          errorText={errors.username?.message}
        >
          <Input
            id="username"
            placeholder="Your username"
            {...register("username", {
              required: "Username is required",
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

        <Text fontSize="sm" mt={5}>
          {isRegistering
            ? "Already have an account?"
            : "Don't have an account?"}
          <Button onClick={onToggle} ml={4} type="button">
            {isRegistering ? "Login" : "Register"}
          </Button>
        </Text>
      </VStack>
    </Box>
  );
};

export default AuthForm;
