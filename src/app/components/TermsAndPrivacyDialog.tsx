"use client";

import {
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogBackdrop,
} from "@/components/ui/dialog";
import { Tabs, Text, Box } from "@chakra-ui/react";

const TermsAndPrivacyDialog = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  return (
    <DialogRoot open={isOpen}>
      <DialogBackdrop />
      <DialogContent>
        <DialogCloseTrigger onClick={onClose} />
        <DialogHeader>
          <DialogTitle>Legal Documentation</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <Tabs.Root defaultValue="TOS">
            <Tabs.List>
              <Tabs.Trigger value="TOS">Terms of Service</Tabs.Trigger>
              <Tabs.Trigger value="Privacy Policy">Privacy Policy</Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="TOS">
              <Box
                maxH="400px"
                overflowY="auto"
                p={4}
                borderWidth={1}
                borderRadius="md"
              >
                <Text fontSize="sm">
                  <b>Terms of Service</b>
                  <br />
                  <br />
                  <b>1. Acceptance of Terms</b>
                  <br />
                  By accessing and using Embedeon, you accept and agree to be
                  bound by the terms and provisions of this agreement. In
                  addition, when using Embedeon’s particular services, you shall
                  be subject to any posted guidelines or rules applicable to
                  such services.
                  <br />
                  <br />
                  <b>2. Description of Service</b>
                  <br />
                  Embedeon is a free service provided by OasisLab that allows
                  users to upload videos and generate embeds for use in posts on
                  Patreon. The service is provided &quot;as is&quot; and
                  &quot;as available&quot; without any warranties of any kind.
                  <br />
                  <br />
                  <b>3. User Conduct</b>
                  <br />
                  You agree to use Embedeon only for lawful purposes. You agree
                  not to take any action that might compromise the security of
                  the site, render the site inaccessible to others, or otherwise
                  cause damage to the site or its content. You agree not to
                  alter, modify, or access any of the site’s system content or
                  features in a manner not explicitly permitted. This does not
                  restrict your ability to upload and manage your own content as
                  intended by the service.
                  <br />
                  <br />
                  <b>4. Prohibited Content</b>
                  <br />
                  You agree not to upload, embed, or otherwise make available
                  any content that:
                  <br />
                  - Is illegal, harmful, threatening, abusive, harassing,
                  defamatory, vulgar, obscene, libelous, invasive of
                  another&apos;s privacy, hateful, or racially, ethnically, or
                  otherwise objectionable.
                  <br />
                  - You do not have a right to make available under any law or
                  under contractual or fiduciary relationships.
                  <br />
                  - Infringes any patent, trademark, trade secret, copyright, or
                  other proprietary rights of any party.
                  <br />
                  - Contains software viruses or any other computer code, files,
                  or programs designed to interrupt, destroy, or limit the
                  functionality of any computer software, hardware, or
                  telecommunications equipment.
                  <br />
                  <br />
                  <b>5. Termination</b>
                  <br />
                  We reserve the right to terminate or suspend your access to
                  Embedeon at any time, without notice, for conduct that we
                  believe violates these Terms of Service or is harmful to other
                  users of the service, us, or third parties, or for any other
                  reason.
                  <br />
                  <br />
                  <b>6. Modifications to Service</b>
                  <br />
                  We reserve the right to modify or discontinue, temporarily or
                  permanently, the service (or any part thereof) with or without
                  notice at any time. You agree that Embedeon shall not be
                  liable to you or to any third party for any modification,
                  suspension, or discontinuance of the service.
                  <br />
                  <br />
                  <b>7. Disclaimer of Warranties</b>
                  <br />
                  You expressly understand and agree that your use of the
                  service is at your sole risk. The service is provided on an
                  &quot;as is&quot; and &quot;as available&quot; basis. Embedeon
                  expressly disclaims all warranties of any kind, whether
                  express or implied.
                  <br />
                  <br />
                  <b>8. Limitation of Liability</b>
                  <br />
                  You expressly understand and agree that Embedeon (and by
                  extension, OasisLab) shall not be liable for any direct,
                  indirect, incidental, special, consequential, or exemplary
                  damages, including but not limited to damages for loss of
                  profits, goodwill, use, data, or other intangible losses (even
                  if Embedeon has been advised of the possibility of such
                  damages), resulting from the use or the inability to use the
                  service.
                  <br />
                  <br />
                  <b>9. Governing Law</b>
                  <br />
                  These Terms of Service shall be governed by and construed in
                  accordance with the laws of the jurisdiction in which Embedeon
                  operates, without regard to its conflict of law provisions.
                  <br />
                  <br />
                  <b>10. Contact Information</b>
                  <br />
                  If you have any questions about these Terms of Service, please
                  contact us at support@oasislab.com.
                  <br />
                  <br />
                </Text>
              </Box>
            </Tabs.Content>
            <Tabs.Content value="Privacy Policy">
              <Box
                maxH="400px"
                overflowY="auto"
                p={4}
                borderWidth={1}
                borderRadius="md"
              >
                <Text fontSize="sm">
                  <b>Privacy Policy</b>
                  <br />
                  <br />
                  <b>1. Introduction</b>
                  <br />
                  Embedeon is committed to protecting your privacy. This Privacy
                  Policy explains how we collect, use, disclose, and safeguard
                  your information when you use our service.
                  <br />
                  <br />
                  <b>2. Information We Collect</b>
                  <br />
                  We may collect the following types of information:
                  <br />- <b>Personal Information:</b> When you register for an
                  account, we collect your username, email address, and
                  password.
                  <br />- <b>Uploaded Content:</b> We collect and store the
                  videos you upload to our service.
                  <br />- <b>Usage Data:</b> We collect information about your
                  interactions with our service, such as the videos you upload
                  and the embeds you generate.
                  <br />- <b>Technical Data:</b> We collect information about
                  your device and internet connection, including your IP
                  address, browser type, and operating system.
                  <br />
                  <br />
                  <b>3. How We Use Your Information</b>
                  <br />
                  We use the information we collect for the following purposes:
                  <br />- <b>To Provide and Maintain Our Service:</b> We use
                  your information to operate and maintain Embedeon, including
                  processing your uploads and generating embeds.
                  <br />- <b>To Communicate with You:</b> We may use your email
                  address to send you updates, notifications, and other
                  information related to your use of our service.
                  <br />- <b>To Improve Our Service:</b> We use the information
                  we collect to understand how our service is used and to make
                  improvements.
                  <br />- <b>To Ensure Compliance:</b> We may use your
                  information to ensure compliance with our Terms of Service and
                  to prevent misuse of our service.
                  <br />
                  <br />
                  <b>4. Sharing Your Information</b>
                  <br />
                  We do not share your personal information with third parties
                  except in the following circumstances:
                  <br />- <b>With Your Consent:</b> We may share your
                  information with third parties if you have given us your
                  explicit consent to do so.
                  <br />- <b>For Legal Reasons:</b> We may disclose your
                  information if required to do so by law or in response to
                  valid requests by public authorities.
                  <br />- <b>To Protect Our Rights:</b> We may disclose your
                  information to protect the rights, property, or safety of
                  Embedeon, our users, or others.
                  <br />
                  <br />
                  <b>5. Data Security</b>
                  <br />
                  We take reasonable measures to protect your information from
                  unauthorized access, use, or disclosure. However, no method of
                  transmission over the internet or method of electronic storage
                  is 100% secure, and we cannot guarantee absolute security.
                  <br />
                  <br />
                  <b>6. Data Retention</b>
                  <br />
                  We retain your information for as long as necessary to provide
                  our service and fulfill the purposes outlined in this Privacy
                  Policy. We may also retain and use your information to comply
                  with legal obligations, resolve disputes, and enforce our
                  agreements.
                  <br />
                  <br />
                  <b>7. Your Rights</b>
                  <br />
                  You have the following rights regarding your information:
                  <br />- <b>Access:</b> You have the right to access the
                  information we hold about you.
                  <br />- <b>Correction:</b> You have the right to request
                  correction of any inaccurate or incomplete information.
                  <br />- <b>Deletion:</b> You have the right to request
                  deletion of your information, subject to certain legal
                  obligations.
                  <br />- <b>Objection:</b> You have the right to object to the
                  processing of your information in certain circumstances.
                  <br />
                  <br />
                  <b>8. Changes to This Privacy Policy</b>
                  <br />
                  We may update this Privacy Policy from time to time. We will
                  notify you of any changes by posting the new Privacy Policy on
                  our website. You are advised to review this Privacy Policy
                  periodically for any changes.
                  <br />
                  <br />
                  <b>9. Contact Us</b>
                  <br />
                  If you have any questions about this Privacy Policy, please
                  contact us at support@oasislab.com.
                  <br />
                  <br />
                </Text>
              </Box>
            </Tabs.Content>
          </Tabs.Root>
        </DialogBody>
      </DialogContent>
    </DialogRoot>
  );
};

export default TermsAndPrivacyDialog;
