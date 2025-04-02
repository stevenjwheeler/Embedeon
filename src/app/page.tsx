"use client";

import { useState, useEffect } from "react";
import { fetchVideos, handleLogout, getAuthenticatedUser } from "./utils";
import AuthForm from "./components/AuthForm";
import VideoUpload from "./components/VideoUpload";
import VideoList from "./components/VideoList";
import {
  Flex,
  Heading,
  Text,
  VStack,
  HStack,
  Button,
  Card,
  CardBody,
  CardHeader,
  Separator,
  Alert,
  Link,
} from "@chakra-ui/react";
import { Toaster } from "@/components/ui/toaster";
import { Tooltip } from "@/components/ui/tooltip";
import { FiSettings, FiLogOut, FiFlag } from "react-icons/fi";
import SettingsDialog from "./components/SettingsDialog";
import TermsAndPrivacyDialog from "./components/TermsAndPrivacyDialog";
import ReportEmbedDialog from "./components/ReportDialog";
import { Video } from "@/app/utils/types";
import DonateDialog from "./components/DonateDialog";

const HomePage = () => {
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isTermsAndPrivacyOpen, setIsTermsAndPrivacyOpen] =
    useState<boolean>(false);
  const [isReportEmbedOpen, setIsReportEmbedOpen] = useState<boolean>(false);
  const [isDonationOpen, setIsDonationOpen] = useState<boolean>(false);
  const [videos, setVideos] = useState<Video[]>([]);

  useEffect(() => {
    // Check if the user is already logged in
    const checkAuth = async () => {
      const user = await getAuthenticatedUser();
      if (user) {
        setIsLoggedIn(true);
        fetchVideos(setVideos);
      }
    };

    checkAuth();
  }, []);

  const logout = () => {
    handleLogout(setIsLoggedIn);
  };

  if (isLoggedIn) {
    return (
      <Flex
        height="100vh"
        padding={5}
        alignItems="center"
        justifyContent="center"
        py={8}
      >
        <Toaster />
        <Card.Root maxW={{ base: "100%", sm: "90%", md: "75%", lg: "50%" }} w="full" shadow="xl">
          <CardHeader display="flex" justifyContent="space-between">
            <HStack>
              <Heading as="h1" size="xl">
                Embedeon
                <Text fontSize="xs" color="gray.500">
                  A free service by OasisLab
                </Text>
              </Heading>
              <HStack position="absolute" right="20px">
                <Tooltip content="Report content hosted on Embedeon">
                  <Button
                    aria-label="Report content hosted on Embedeon"
                    size="sm"
                    width="40px"
                    height="40px"
                    backgroundColor={"orange.300"}
                    onClick={() => setIsReportEmbedOpen(true)}
                  >
                    <FiFlag />
                  </Button>
                </Tooltip>
                <Tooltip content="Settings">
                  <Button
                    aria-label="Settings"
                    size="sm"
                    width="40px"
                    height="40px"
                    onClick={() => setIsSettingsOpen(true)}
                  >
                    <FiSettings />
                  </Button>
                </Tooltip>
                <Tooltip content="Logout">
                  <Button
                    aria-label="Logout"
                    size="sm"
                    width="40px"
                    height="40px"
                    backgroundColor={"red.400"}
                    onClick={logout}
                  >
                    <FiLogOut />
                  </Button>
                </Tooltip>
              </HStack>
            </HStack>
          </CardHeader>
          <Separator mt={5} />
          <CardBody>
            <VStack gap={6} width="full">
              <Text fontSize="lg" alignSelf="flex-start">
                Upload a new video to generate an embed:
              </Text>
              <VideoUpload fetchVideos={() => fetchVideos(setVideos)} />
              <Text fontSize="lg" alignSelf="flex-start">
                Your uploaded videos and embeds:
              </Text>
              <VideoList
                videos={videos}
                fetchVideos={() => fetchVideos(setVideos)}
              />
            </VStack>
          </CardBody>
          <Alert.Root
            status="info"
            variant="subtle"
            size="sm"
            flexDirection="row"
            alignItems="center"
            justifyContent="center"
          >
            <Alert.Indicator />
            <Alert.Title>
              <Link color="blue.500" onClick={() => setIsDonationOpen(true)}>
                Embedeon is 100% free to use, but relies on donations to keep
                the service running. If you find this useful, please
                consider donating to support the service. (Click here to learn how to!)
              </Link>
            </Alert.Title>
          </Alert.Root>
        </Card.Root>
        <SettingsDialog
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          onOpenTerms={() => setIsTermsAndPrivacyOpen(true)}
          setIsLoggedIn={setIsLoggedIn}
        />
        <ReportEmbedDialog
          isOpen={isReportEmbedOpen}
          onClose={() => setIsReportEmbedOpen(false)}
          onOpenTerms={() => setIsTermsAndPrivacyOpen(true)}
        />
        <TermsAndPrivacyDialog
          isOpen={isTermsAndPrivacyOpen}
          onClose={() => setIsTermsAndPrivacyOpen(false)}
        />
        <DonateDialog
          isOpen={isDonationOpen}
          onClose={() => setIsDonationOpen(false)}
        />
      </Flex>
    );
  }

  return (
    <Flex
      height="100vh"
      alignItems="center"
      justifyContent="center"
      padding={5}
      py={8}
    >
      <Toaster />
      <Card.Root maxW="lg" w="full" shadow="xl">
        <CardHeader display="flex" justifyContent="space-between">
          <HStack>
            <Heading as="h1" size="xl">
              Embedeon
              <Text fontSize="xs" color="gray.500">
                A free service by OasisLab
              </Text>
            </Heading>
            <HStack position="absolute" right="20px">
              <Tooltip content="Report content hosted on Embedeon">
                <Button
                  aria-label="Report content hosted on Embedeon"
                  size="sm"
                  width="40px"
                  height="40px"
                  backgroundColor={"orange.300"}
                  onClick={() => setIsReportEmbedOpen(true)}
                >
                  <FiFlag />
                </Button>
              </Tooltip>
            </HStack>
          </HStack>
        </CardHeader>
        <Separator mt={5} />
        <CardBody>
          <VStack gap={6} width="full">
            <Text fontSize="lg">
              Embedeon is a 100% free service that lets you upload videos and
              generate embeds to use in various places across the internet such as 
              Patreon, Reddit, or directly through HTML.
            </Text>
            <AuthForm
              isRegistering={isRegistering}
              onToggle={() => setIsRegistering(!isRegistering)}
              setIsLoggedIn={setIsLoggedIn}
              fetchVideos={() => fetchVideos(setVideos)}
            />
          </VStack>
        </CardBody>
        <Card.Footer>
          <Text fontSize="sm" color="gray.500">
            By using Embedeon, you agree to our{" "}
            <Link
              color="blue.500"
              onClick={() => setIsTermsAndPrivacyOpen(true)}
            >
              Terms of Service and Privacy Policy
            </Link>
            .
          </Text>
        </Card.Footer>
      </Card.Root>
      <TermsAndPrivacyDialog
        isOpen={isTermsAndPrivacyOpen}
        onClose={() => setIsTermsAndPrivacyOpen(false)}
      />
      <ReportEmbedDialog
        isOpen={isReportEmbedOpen}
        onClose={() => setIsReportEmbedOpen(false)}
        onOpenTerms={() => setIsTermsAndPrivacyOpen(true)}
      />
    </Flex>
  );
};

export default HomePage;
