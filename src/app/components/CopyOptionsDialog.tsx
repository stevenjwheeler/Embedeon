"use client";
import {
  VStack,
  Button,
  Box,
  Separator,
  Text,
  Flex,
  Input,
  useClipboard,
  Alert,
} from "@chakra-ui/react";
import { toaster } from "@/components/ui/toaster";
import {
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogBackdrop,
} from "@/components/ui/dialog";
import { useEffect, useState } from "react";

interface CopyOptionsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string;
  userId: string;
  videoId: string;
}

const CopyOptionsDialog = ({
  isOpen,
  onClose,
  /*   videoUrl, */
  userId,
  videoId,
}: CopyOptionsDialogProps) => {
  const [fullURL, setFullURL] = useState<string>("");

  useEffect(() => {
    // Get the origin (protocol + hostname + port)
    const origin = window.location.origin;

    // Generate the URL to our video API endpoint
    setFullURL(`${origin}/video/${userId}/${videoId}`);
  }, [userId, videoId]);

  // Generate embed code using our proxied URL
  const embedCode = `<iframe src="${fullURL}" frameborder="0" allowfullscreen></iframe>`;

  // Set up clipboard functionality for all options
  const directLinkClipboard = useClipboard({ value: fullURL });
  const embedCodeClipboard = useClipboard({ value: embedCode });

  return (
    <DialogRoot open={isOpen}>
      <DialogBackdrop />
      <DialogContent>
        <DialogCloseTrigger onClick={onClose} />
        <DialogHeader>
          <DialogTitle>Copy Embed</DialogTitle>
        </DialogHeader>
        <Separator />
        <DialogBody>
          <VStack gap={6} align="stretch">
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
                Although we have support for oEmbed, we are currently having
                issues with services that use the Embedly API to complete embedding
                (this includes Patreon). We are trying to resolve this issue. If
                you are a Patreon user, please use the video link option below
                inside your post instead of embedding for the time being.
              </Alert.Title>
            </Alert.Root>
            {/* <Box>
              <Text fontWeight="bold" mb={2} mt={4}>Patreon-friendly link</Text>
              <Text fontSize="sm" color="gray.500" mb={3}>
                Use this link for Patreon embedding.
              </Text>
              <Flex>
                <Input
                  value={fullURL}
                  readOnly
                  mr={2}
                />
                <Button
                  onClick={() => {
                    patreonLinkClipboard.copy();
                    toaster.create({
                      title: "Patreon-friendly link copied to clipboard",
                    });
                  }}
                  disabled={!fullURL}
                >
                  {patreonLinkClipboard.copied ? "Copied" : "Copy"}
                </Button>
              </Flex>
            </Box>

            <Separator />*/}

            <Box>
              <Text fontWeight="bold" mb={2} mt={3}>
                Video link
              </Text>
              <Text fontSize="sm" color="gray.500" mb={3}>
                A link to the video on embedeon.
              </Text>
              <Flex>
                <Input value={fullURL} readOnly mr={2} />
                <Button
                  onClick={() => {
                    directLinkClipboard.copy();
                    toaster.create({
                      title: "Direct link copied to clipboard",
                    });
                  }}
                >
                  {directLinkClipboard.copied ? "Copied" : "Copy"}
                </Button>
              </Flex>
            </Box>

            <Separator />

            <Box>
              <Text fontWeight="bold" mb={2}>
                Embed code
              </Text>
              <Text fontSize="sm" color="gray.500" mb={3}>
                A pregenerated HTML code snippet to embed the video.
              </Text>
              <Flex>
                <Input value={embedCode} readOnly mr={2} />
                <Button
                  onClick={() => {
                    embedCodeClipboard.copy();
                    toaster.create({
                      title: "Embed code copied to clipboard",
                    });
                  }}
                >
                  {embedCodeClipboard.copied ? "Copied" : "Copy"}
                </Button>
              </Flex>
            </Box>

            <Box pt={4}>
              <Button onClick={onClose} width="full">
                Close
              </Button>
            </Box>
          </VStack>
        </DialogBody>
      </DialogContent>
    </DialogRoot>
  );
};

export default CopyOptionsDialog;
