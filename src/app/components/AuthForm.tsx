"use client";

import axios from 'axios';
import { 
  VStack, 
  Input, 
  Button, 
  Text,
  Box, 
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import { Field } from "@/components/ui/field";
import { toaster } from "@/components/ui/toaster";

interface AuthFormProps {
  isRegistering: boolean;
  onToggle: () => void;
  setMessage: (message: string) => void;
  setIsLoggedIn: (isLoggedIn: boolean) => void;
  fetchVideos: () => void;
}

interface FormValues {
  username: string;
  email: string;
  password: string;
}

const AuthForm = ({ isRegistering, onToggle, setMessage, setIsLoggedIn, fetchVideos }: AuthFormProps) => {
  const { handleSubmit, register, formState: { errors }, reset } = useForm<FormValues>({
    defaultValues: {
      username: "",
      email: "",
      password: ""
    }
  });

  const onSubmit = async (data: FormValues) => {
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
          setMessage("An unexpected error occurred during login");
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
          setMessage("An unexpected error occurred");
        }
      }
    } catch (error: unknown) {
      // Extract the error message from the response
      let errorMessage = "An unexpected error occurred";
      if (axios.isAxiosError(error) && error.response) {
        errorMessage = error.response.data?.error || errorMessage;
      }
      setMessage(errorMessage);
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
                  message: "Please enter a valid email address"
                }
              })}
            />
          </Field>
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
              required: "Username is required"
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
                  message: "Password must be at least 8 characters"
                }
              })}
            />
        </Field>

        <Button
          width="full"
          colorScheme="blue"
          type="submit"
        >
          {isRegistering ? "Register" : "Login"}
        </Button>

        <Text fontSize="sm" mt={5}>
          {isRegistering ? "Already have an account?" : "Don't have an account?"}
          <Button 
            onClick={onToggle} 
            ml={4}
            type="button"
          >
            {isRegistering ? "Login" : "Register"}
          </Button>
        </Text>
      </VStack>
    </Box>
  );
};

export default AuthForm;