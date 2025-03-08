"use client";

import { useState, useEffect } from 'react';
import { fetchVideos, handleLogout } from './utils';
import AuthForm from './components/AuthForm';
import VideoUpload from './components/VideoUpload';
import VideoList from './components/VideoList';
import { 
  Flex,
  Heading, 
  Text, 
  VStack, 
  Button,
  Card,
  CardBody,
  CardHeader,
  Separator
} from '@chakra-ui/react';
import { Toaster, toaster } from "@/components/ui/toaster"

const HomePage = () => {
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  interface Video {
    internalname: string;
    originalname: string;
  }
  const [videos, setVideos] = useState<Video[]>([]);

  const handleSetMessage = (msg: string) => {
    toaster.create({
      title: msg
    });
  };

  useEffect(() => {
    // Check if the user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
      if (token) {
        fetchVideos(token, setVideos, handleSetMessage);
      }
    }
  }, []);

  const logout = () => {
    handleLogout();
  };

  if (isLoggedIn) {
    return (
      <Flex height="100vh" padding={5} alignItems="center" justifyContent="center" py={8}>
        <Toaster />
        <Card.Root maxW="xl" w="full" shadow='xl'>
          <CardHeader>
            <Heading as="h1" size="xl">Embedeon</Heading>
          </CardHeader>
          <Separator mt={5}/>
          <CardBody>
            <VStack gap={6} width="full">
              <Text fontSize="lg" alignSelf="flex-start">Upload a new video to generate an embed:</Text>
              <VideoUpload 
                setMessage={handleSetMessage} 
                fetchVideos={() => {
                  const token = localStorage.getItem('token');
                  if (token) {
                    fetchVideos(token, setVideos, handleSetMessage);
                  }
                }} 
              />
              <Text fontSize="lg" alignSelf="flex-start">Your uploaded videos and embeds:</Text>
              <VideoList 
                videos={videos} 
                fetchVideos={() => {
                  const token = localStorage.getItem('token');
                  if (token) {
                    fetchVideos(token, setVideos, handleSetMessage);
                  }
                }} 
                setMessage={handleSetMessage} 
              />
              <Button backgroundColor={"red.400"} onClick={logout} width="200px">
                Logout
              </Button>
            </VStack>
          </CardBody>
        </Card.Root>
      </Flex>
    );
  }

  return (
    <Flex height="100vh" alignItems="center" justifyContent="center" py={8}>
      <Toaster />
      <Card.Root maxW="lg" w="full" shadow='xl'>
        <CardHeader>
          <Heading as="h1" size="xl">Embedeon</Heading>
        </CardHeader>
        <Separator mt={5}/>
        <CardBody>
          <VStack gap={6} width="full">
            <Text fontSize="lg">
              Embedeon is a 100% free service that lets you upload videos and generate embeds to use in posts on Patreon.
            </Text>
            <AuthForm
              isRegistering={isRegistering}
              onToggle={() => setIsRegistering(!isRegistering)}
              setMessage={handleSetMessage}
              setIsLoggedIn={setIsLoggedIn}
              fetchVideos={() => {
                const token = localStorage.getItem('token');
                if (token) {
                  fetchVideos(token, setVideos, handleSetMessage);
                }
              }}
            />
          </VStack>
        </CardBody>
      </Card.Root>
    </Flex>
  );
};

export default HomePage;
