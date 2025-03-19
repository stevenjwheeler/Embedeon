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
import { Tabs, Text, Box, Separator } from "@chakra-ui/react";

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
        <Separator />
        <DialogBody>
          <Tabs.Root defaultValue="TOS">
            <Tabs.List>
              <Tabs.Trigger value="TOS">Terms of Service</Tabs.Trigger>
              <Tabs.Trigger value="PP">Privacy Policy</Tabs.Trigger>
              <Tabs.Trigger value="COPY">Copyright and IP Policy</Tabs.Trigger>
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
                  such services, including this Terms of Service.
                  <br />
                  <br />
                  <b>2. Description of Service</b>
                  <br />
                  Embedeon is a free service provided by OasisLab that allows
                  users to upload videos and generate embeds for use in various services, such as
                  Patreon. The service is provided &quot;as is&quot; and &quot;as available&quot;
                  without any warranties of any kind.
                  <br />
                  <br />
                  <b>3. User Responsibilities</b>
                  <br />
                  As a user of Embedeon, you are responsible for:
                  <br />- <b>Account Security:</b> Keeping your account
                  credentials secure and ensuring unauthorized access to your
                  account does not occur.
                  <br />- <b>Content Compliance:</b> Ensuring that all content
                  you upload or share adheres to these Terms of Service and any
                  applicable laws.
                  <br />- <b>Reporting Violations:</b> Reporting any suspected
                  violations of this agreement to support@oasislab.com.
                  <br />
                  <br />
                  <b>4. Prohibited Activities</b>
                  <br />
                  You agree not to use Embedeon for any of the following
                  purposes:
                  <br />- <b>Illegal Activities:</b> Engaging in unlawful
                  activities, including uploading, posting, or sharing content
                  that is illegal, harmful, threatening, abusive or otherwise questionable.
                  <br />- <b>Adult Content:</b> Uploading, posting, or sharing
                  adult content.
                  <br />- <b>Harassment:</b> Harassing, bullying, or
                  threatening other users.
                  <br />- <b>Fraudulent Activities:</b> Engaging in fraudulent
                  activities, including phishing, scamming, or impersonation.
                  <br />- <b>Intellectual Property Infringement:</b> Violating
                  the copyright, trademark, or other intellectual property
                  rights of others.
                  <br />- <b>Malicious Content:</b> Distributing viruses,
                  malware, or any harmful code that could compromise the service
                  or user systems.
                  <br />- <b>Unauthorized Access:</b> Attempting to access,
                  disrupt, or compromise systems, user accounts, or the service
                  infrastructure without permission.
                  <br />- <b>Interference:</b> Interfering with or disrupting
                  the functionality, security, or accessibility of the service.
                  <br />- <b>Impersonation:</b> Misrepresenting your identity,
                  affiliation, or authority within the service.
                  <br />- <b>Data Harvesting:</b> Collecting or storing personal
                  data of other users without their explicit consent.
                  <br />
                  <br />
                  {/* <b>5. Adult Content</b>
                  <br />
                  Embedeon allows the uploading and embedding of adult content, 
                  provided that they follow these rules:
                  <br />- <b>Age Restriction:</b> You must be at least 18 years
                  old to upload or view adult content.
                  <br />- <b>Consent:</b> All individuals depicted in adult
                  content must be over the age of 18 and have given their consent.
                  <br />- <b>Compliance:</b> Adult content must comply with all
                  applicable laws and regulations.
                  <br />- <b>Safe sharing:</b> Embeds of adult content must be
                  shared responsibly and not be made available to individuals who
                  are not of legal age. (e.g. Patreon, this means that you should only
                  embed that content in posts that are marked as adult.)
                  <br />- <b>Follows embed site TOS:</b> The terms of service of the
                  platform (e.g. Patreon) where the embed is shared to must allow for
                  the sharing of adult content and all rules related to such content
                  must be followed, including age restrictions and content guidelines.
                  <br />
                  <br /> */}
                  <b>5. Termination</b>
                  <br />
                  We reserve the right to investigate and take appropriate
                  action against any violations of this agreement. Such action
                  may include, but is not limited to:
                  <br />
                  - Removing or modifying infringing content.
                  <br />
                  - Terminating or suspending user accounts.
                  <br />
                  - Reporting illegal activities or misconduct to the
                  appropriate authorities.
                  <br />
                  We also reserve the right to terminate or suspend your access
                  to Embedeon at any time, without notice, for any conduct that
                  we believe violates these Terms of Service or is harmful to
                  other users, us, or third parties.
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
                  &quot;as is&quot; and &quot;as available&quot; basis. Embedeon expressly disclaims
                  all warranties of any kind, whether express or implied.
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
            <Tabs.Content value="PP">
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
                  account, we collect your email address and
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
            <Tabs.Content value="COPY">
              <Box
                maxH="400px"
                overflowY="auto"
                p={4}
                borderWidth={1}
                borderRadius="md"
              >
                <b>Copyright and Intellectual Property Policy</b>
                <br />
                <br />
                <b>1. Introduction</b>
                <br />
                Embedeon respects the intellectual property rights of others and
                expects its users to do the same. This Copyright and
                Intellectual Property Policy (&quot;Policy&quot;) outlines our procedures
                for addressing claims of copyright and intellectual property
                infringement.
                <br />
                <br />
                <b>2. Reporting Copyright and IP Infringement</b>
                <br />
                If you believe that your copyrighted work or other intellectual
                property rights have been infringed upon through our service,
                please provide our designated Copyright Agent with the following
                information:
                <br />
                - Identification of the copyrighted work or intellectual
                property that you claim has been infringed.
                <br />
                - Identification of the material that you claim is infringing
                and where it is located on the service.
                <br />
                - Your contact information, including your name, address,
                telephone number, and email address.
                <br />
                - A statement by you that you have a good faith belief that the
                disputed use is not authorized by the copyright owner, its
                agent, or the law.
                <br />
                - A statement by you, made under penalty of perjury, that the
                above information in your notice is accurate and that you are
                the copyright or intellectual property owner or authorized to
                act on the copyright or intellectual property owner&apos;s behalf.
                <br />
                - Your electronic or physical signature.
                <br />
                <br />
                Please send this information to our designated Copyright Agent
                at:
                <br />
                <b>Email:</b> support@oasislab.com
                <br />
                <br />
                <b>3. Counter-Notification</b>
                <br />
                If you believe that your content was removed or disabled by
                mistake or misidentification, you may submit a
                counter-notification to our Copyright Agent with the following
                information:
                <br />
                - Identification of the material that has been removed or to
                which access has been disabled, and the location at which the
                material appeared before it was removed or disabled.
                <br />
                - A statement by you, made under penalty of perjury, that you
                have a good faith belief that the material was removed or
                disabled as a result of mistake or misidentification of the
                material to be removed or disabled.
                <br />
                - Your contact information, including your name, address,
                telephone number, and email address.
                <br />
                - A statement that you consent to the jurisdiction of the courts
                of England and Wales, and that you will accept service of
                process from the person who provided the original notification
                of the alleged infringement.
                <br />
                - Your electronic or physical signature.
                <br />
                <br />
                Please send this information to our designated Copyright Agent
                at:
                <br />
                <b>Email:</b> support@oasislab.com
                <br />
                <br />
                <b>4. Repeat Infringers</b>
                <br />
                Embedeon will terminate user accounts that are determined to be
                repeat infringers of intellectual property rights in appropriate
                circumstances.
                <br />
                <br />
                <b>5. Modifications to This Policy</b>
                <br />
                Embedeon may update this Policy from time to time. We will
                notify you of any changes by posting the new Policy on our
                website. You are advised to review this Policy periodically for
                any changes.
                <br />
                <br />
                <b>6. Contact Us</b>
                <br />
                If you have any questions about this Copyright and Intellectual
                Property Policy, please contact us at support@oasislab.com.
                <br />
                <br />
              </Box>
            </Tabs.Content>
          </Tabs.Root>
        </DialogBody>
      </DialogContent>
    </DialogRoot>
  );
};

export default TermsAndPrivacyDialog;
