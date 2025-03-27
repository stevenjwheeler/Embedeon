"use client";

import { useState, useRef } from "react";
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
import { Video } from "@/app/utils/types";
import { deleteVideo } from "../utils";
import CopyOptionsDialog from "./CopyOptionsDialog";

interface VideoListProps {
  videos: Video[];
  fetchVideos: () => void;
}

const VideoList = ({ videos, fetchVideos }: VideoListProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  
  // Add state for the copy options dialog
  const [isCopyDialogOpen, setIsCopyDialogOpen] = useState(false);
  const [videoCopyOptions, setVideoCopyOptions] = useState<Video | null>(null);

  const handleDeleteVideo = async (videoId: string) => {
    if (!selectedVideo) return;
    
    setIsDeleting(true);
    
    const success = await deleteVideo(videoId, fetchVideos);
    
    if (success) {
      setSelectedVideo(null);
    }
    
    setIsDeleting(false);
    setIsOpen(false);
  };

  const onDeleteClick = (video: Video) => {
    setSelectedVideo(video);
    setIsOpen(true);
  };
  
  // Add handler for copy button click
  const onCopyClick = (video: Video) => {
    setVideoCopyOptions(video);
    setIsCopyDialogOpen(true);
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
                    <Text 
                      overflow="hidden" 
                      textOverflow="ellipsis"
                    >
                      {video.originalname}
                    </Text>
                    <Text 
                      fontSize="sm" 
                      color="gray.500" 
                      overflow="hidden" 
                      textOverflow="ellipsis"
                    >
                      {formatDateToLocal(video.uploaddatetime)}
                    </Text>
                  </Heading>
                </CardHeader>
                <CardFooter pt={2} display="flex" flexWrap="wrap" gap={2}>
                  <Button
                    colorScheme="blue"
                    size="sm"
                    onClick={() => alert("Analytics is coming soon")}
                  >
                    View analytics
                  </Button>
                  <Button
                    colorScheme="blue"
                    size="sm"
                    onClick={() => onCopyClick(video)}
                  >
                    Copy embed
                  </Button>
                  <Button
                    backgroundColor={"red.600"}
                    color={"white"}
                    size="sm"
                    onClick={() => onDeleteClick(video)}
                  >
                    Delete
                  </Button>
                </CardFooter>
              </Card.Root>
            ))}
          </Grid>
        </Box>
      )}

      {/* Delete confirmation dialog */}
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
            wherever linked.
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
              onClick={() => handleDeleteVideo(selectedVideo!.internalname)}
              ml={3}
              loading={isDeleting}
              loadingText="Deleting..."
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogRoot>
      
      {/* Copy options dialog */}
      {videoCopyOptions && (
        <CopyOptionsDialog 
        isOpen={isCopyDialogOpen} 
        onClose={() => setIsCopyDialogOpen(false)} 
        videoUrl={videoCopyOptions.url}
        userId={videoCopyOptions.userid}
        videoId={videoCopyOptions.internalname}
      />
      )}
    </VStack>
  );
};

export default VideoList;
