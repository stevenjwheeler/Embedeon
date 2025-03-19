"use client";

import { useEffect, useState } from "react";
import { Box, Text, Spinner, Center } from "@chakra-ui/react";
import { useSearchParams, useRouter } from "next/navigation";
import { verifyEmailAddress } from "@/app/utils";

const VerifyEmail = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSuccess, setIsSuccess] = useState<boolean | null>(null);
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const verifyEmail = async () => {
      setIsLoading(true);
      setIsSuccess(null);

      const token = searchParams.get("token");
      const type = searchParams.get("type");
      const email = searchParams.get("email");

      if (!token || !type || !email) {
        console.error("Missing parameters in URL");
        setIsSuccess(false);
        setIsLoading(false);
        return;
      }

      try {
        const verificationResult = await verifyEmailAddress(token, type, email);

        setIsSuccess(verificationResult);
      } catch (error: unknown) {
        if (error instanceof Error) {
          console.error("Error verifying email:", error.message);
        } else {
          console.error("An unknown error occurred during email verification.");
        }
        setIsSuccess(false);
      } finally {
        setIsLoading(false);
      }
    };

    verifyEmail();
  }, [searchParams, router]);

  useEffect(() => {
    if (isSuccess === true) {
      // Redirect to login page after 3 seconds
      const timer = setTimeout(() => {
        router.push("/");
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isSuccess, router]);

  return (
    <Center height="100vh">
      <Box textAlign="center">
        {isLoading ? (
          <>
            <Spinner size="xl" />
            <Text mt={4}>Verifying your email...</Text>
          </>
        ) : isSuccess === true ? (
          <Text fontSize="xl" color="green.500">
            Email verified successfully! Redirecting to login...
          </Text>
        ) : isSuccess === false ? (
          <Text fontSize="xl" color="red.500">
            Email verification failed. Please try again or contact support.
          </Text>
        ) : (
          <>
            <Spinner size="xl" />
            <Text mt={4}>Verifying your email...</Text>
          </>
        )}
      </Box>
    </Center>
  );
};

export default VerifyEmail;