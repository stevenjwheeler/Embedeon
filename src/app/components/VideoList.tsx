"use client";

import { useState, useRef } from "react";
import axios from "axios";
import {
  Box,
  VStack,
  Text,
  Button,
  Heading,
  Grid,
  Card,
  CardHeader,
  CardFooter,
  Flex,
  Separator,
} from "@chakra-ui/react";
import {
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  DialogBackdrop,
} from "@/components/ui/dialog";
import { toaster } from "@/components/ui/toaster";
import { BACKEND_URL } from "../api/config";
import { Video } from "@/types/Video";

interface VideoListProps {
  videos: Video[];
  fetchVideos: () => void;
}

const VideoList = ({ videos, fetchVideos }: VideoListProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const handleDeleteVideo = async (videoId: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(`/api/videos/${videoId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status !== 200) {
        toaster.create({
          title: `Failed to delete video. Status: ${response.status}`,
          type: "error",
        });
        return;
      }

      toaster.create({
        title: "Video deleted successfully.",
        type: "success",
      });
      fetchVideos();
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
      setIsDeleting(false);
      setIsOpen(false);
      setSelectedVideo(null);
    }
  };

  const onDeleteClick = (video: Video) => {
    setSelectedVideo(video);
    setIsOpen(true);
  };

  const onClose = () => {
    setIsOpen(false);
    setSelectedVideo(null);
  };

  const formatDateToLocal = (utcDate: string) => {
    const date = new Date(utcDate);
    return date.toLocaleString();
  };

  return (
    <VStack width="full" align="stretch">
      {videos.length === 0 ? (
        <Box p={3} boxShadow={"inner"} borderRadius="xl" borderWidth={1}>
          <Text>No videos uploaded yet.</Text>
        </Box>
      ) : (
        <Box
          boxShadow={"inner"}
          maxH="400px"
          overflowY="auto"
          borderWidth={1}
          borderRadius="xl"
          p={3}
          css={{
            "&::-webkit-scrollbar": {
              width: "4px",
            },
            "&::-webkit-scrollbar-thumb": {
              background: "gray.200",
              borderRadius: "50px",
              backgroundClip: "content-box",
            },
            "&::-webkit-scrollbar-thumb:hover": {
              background: "gray.500",
            },
            "&::-webkit-scrollbar-track": {
              background: "gray.800",
              borderRadius: "50px",
            },
          }}
        >
          <Grid
            templateColumns={{ base: "repeat(1, 1fr)", md: "repeat(2, 1fr)" }}
            gap={3}
          >
            {videos.map((video) => (
              <Card.Root
                key={video.internalname}
                overflow="hidden"
                boxShadow={"md"}
              >
                <CardHeader>
                  <Heading size="sm" title={video.originalname}>
                    {video.originalname}
                    <Text fontSize="sm" color="gray.500">
                      {formatDateToLocal(video.uploaddatetime)}
                    </Text>
                  </Heading>
                </CardHeader>
                <CardFooter pt={2}>
                  <Button
                    colorScheme="blue"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `<iframe src="${BACKEND_URL}/videos/${video.internalname}" frameborder="0" allowfullscreen></iframe>`
                      );
                      toaster.create({
                        title: "Embed code copied to clipboard.",
                        type: "info",
                      });
                    }}
                  >
                    Copy embed
                  </Button>
                  <Button
                    backgroundColor={"red.600"}
                    color={"white"}
                    size="sm"
                    onClick={() => onDeleteClick(video)}
                    ml={2}
                  >
                    Delete
                  </Button>
                </CardFooter>
              </Card.Root>
            ))}
          </Grid>
        </Box>
      )}

      <DialogRoot open={isOpen}>
        <DialogBackdrop />
        <DialogTrigger />
        <DialogContent>
          <DialogCloseTrigger onClick={onClose} disabled={isDeleting} />
          <DialogHeader>
            <DialogTitle>Delete Video</DialogTitle>
          </DialogHeader>
          <Separator mb={5} />
          <DialogBody>
            {selectedVideo && (
              <Card.Root
                overflow="hidden"
                backgroundColor={"red.muted"}
                boxShadow={"inner"}
                mb={5}
                pb={5}
                width="full"
              >
                <CardHeader>
                  <Flex direction="column">
                    <Heading size="sm" title={selectedVideo?.originalname}>
                      {selectedVideo?.originalname}
                      <Text fontSize="sm" color="gray.500">
                        {formatDateToLocal(selectedVideo!.uploaddatetime)}
                      </Text>
                    </Heading>
                  </Flex>
                </CardHeader>
              </Card.Root>
            )}
            Are you sure you want to delete this video from Embedeon?
            <br />
            <br />
            The embed will stop functioning and the content will be unavailable
            if linked on Patreon.
            <br />
            <br />
            This action cannot be undone.
          </DialogBody>
          <DialogFooter>
            <Button ref={cancelRef} onClick={onClose} disabled={isDeleting}>
              Cancel
            </Button>
            <Button
              backgroundColor={"red.600"}
              color={"white"}
              onClick={() => { setIsDeleting(true); handleDeleteVideo(selectedVideo!.internalname); }}
              ml={3}
              loading={isDeleting}
              loadingText="Deleting..."
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogRoot>
    </VStack>
  );
};

export default VideoList;
