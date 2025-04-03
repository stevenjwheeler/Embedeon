## Embedeon - Frontend and API
This is the frontend and API for Embedeon, which connects to the backend in Supabase Cloud.
Embedeon is a free service that allows users to upload videos and then embed them across the internet in places such as Patreon, Reddit, or directly through HTML, etc.

---

#### Feature list:

| Feature | Status | Implementation | Description |
| ------- | :----: | :------------: | ----------- |
| **Account & Security** |
| User Authentication | ✅ | Supabase/Vercel | Register, login, password reset and banning functionality |
| Email Verification | ✅ | Supabase/Vercel | Secure account creation with email verification |
| CAPTCHA Protection | ✅ | Client/Vercel | Bot protection using hCaptcha integration |
| CORS Protection | ✅ | Vercel | Protection for API endpoints |
| Session management | ✅ | Supabase | Management of users sessions for security |
| Account management | ✅ | Supabase | Functionality for the user to delete their account or change password |
| TOS and privacy policy | ✅ | Client | Legal documentation for TOS, privacy policy and copyright |
| **Video Management** |
| Video Upload | ✅ | Client/Supabase | Direct browser video upload with progress tracking |
| Video Management | ✅ | Client/Supabase | Dashboard to copy embeds and delete videos |
| Video Reporting | ✅ | Vercel/Supabase | Reporting tools for content that violates the TOS of the service |
| Video Processing | 🚧 | Supabase | Automatic transcoding for web compatibility |
| Custom Thumbnails | ⏳ | Supabase | Upload or auto-generate video thumbnails |
| Video Compression | ⏳ | Supabase | Automatic lossless compression to save bandwidth and disk space |
| Increased File Size Limit | ⏳ | Supabase | Support for larger video file uploads |
| Service Referrer Locking | ⏳ | Vercel/Client | Restrict videos to only play when referred from services such as Patreon |
| **Embedding & Integration** |
| Embedding API | ✅ | Vercel | Embed videos across platforms with responsive sizing |
| Direct Sharing | ✅ | Client | Generate direct links and embed codes |
| oEmbed Support | ✅ | Vercel | Standard oEmbed protocol for platform compatibility |
| Social Media Preview | ⏳ | Vercel | Optimized metadata for social media platforms (Open Graph, Twitter cards) |
| Embedly Support | 🚧 | Vercel/Client | Embedly support for platform compatibility |
| Platform Support | 🚧 | Vercel/Client | Works with Patreon, Reddit, WordPress, and more |
| **Player Features** |
| Responsive Player | ✅ | Client | Adapts to different screen sizes and devices |
| Player.js Integration | ✅ | Client | Custom HTML5 video player with event tracking and management |
| Custom Player Branding | ✅ | Client | Embedeon branding in the video player |
| Preloading & Lazy Loading | ✅ | Client | Optimize loading performance for smoother playback experience |
| Adaptive Bitrate Streaming | ⏳ | Client/Supabase | Automatically adjust quality based on viewer's connection |
| **Analytics & Documentation** |
| API Documentation | ✅ | Client | Developer documentation |
| Analytics | 🚧 | Supabase/Vercel | Basic view tracking |
| Referrer Tracking | ⏳ | Vercel/Supabase | See which sites are embedding and driving traffic to videos |
| **Administration & Platform** |
| Platform issue/feedback form | ✅ | Vercel/Supabase | Form for submission of issues or feedback |
| Report Notifications | ⏳ | Vercel/Supabase | Admin notifications for new report submissions, including content reports and platform issue/feedback |
| Custom Domain | ⏳ | External | Dedicated domain name for the platform |
| Donation Information | ⏳ | Client | Provide ways for users to support the platform |

```
  Client: Features implemented in the browser with JavaScript/React
  Vercel: Server-side features running on Vercel (API routes, server components)
  Supabase: Server-side features implemented in Supabase (database, storage, auth, etc.)
  External: Features that require external services or configuration
```

---

#### Tech Stack
- Next.js 14 (App Router)
- TypeScript
- Chakra UI for component design
- Supabase for backend (authentication, storage, database)
- Vercel for hosting

---

#### API Documentation
### Authentication API (through Supabase)

| Function | Description | Parameters |
| -------- | ----------- | ---------- |
| `getAuthenticatedUser` | Gets current authenticated user | - |
| `registerUser` | Registers a new user | `email`, `password`, `captchaToken`, `onSuccess?` |
| `loginUser` | Authenticates a user | `email`, `password`, `onSuccess?` |
| `resetPasswordEmail` | Initiates password reset | `email` |
| `completePasswordReset` | Completes password reset | `newPassword` |
| `validateResetToken` | Validates a password reset token | `token` |
| `changeUserPassword` | Changes user password | `currentPassword`, `newPassword` |
| `handleLogout` | Logs out current user | `callback?` |
| `deleteUserAccount` | Deletes user account and data | - |
| `resendEmailConfirmation` | Resends email verification | `email` |

### Video Management API

| Function | Description | Parameters |
| -------- | ----------- | ---------- |
| `uploadVideo` | Uploads video using TUS protocol | `file`, `onProgress`, `onSuccess`, `onError` |
| `fetchVideos` | Retrieves user's videos | - |
| `fetchVideoMetadata` | Gets metadata for a specific video | `userId`, `videoId` |
| `deleteVideo` | Deletes a specific video | `videoId` |

### Content Reporting API

| Function | Description | Parameters |
| -------- | ----------- | ---------- |
| `submitReport` | Reports inappropriate content | `reportData` |

### Public Endpoints

| Endpoint | Method | Description | Authentication |
| -------- | ------ | ----------- | -------------- |
| `/api/oembed?url=:userId/:videoId` | GET | Standard oEmbed endpoint | Not Required |
| `/video/:userId/:videoId` | GET | Public video player page | Not Required |

### Integration Usage Examples
```javascript
// Authentication example
import { loginUser } from "../utils/accounts";

const handleLogin = async () => {
  const success = await loginUser(email, password, () => {
    // Success callback
    fetchVideos();
  });
  
  if (success) {
    // Handle successful login
  }
};

// Video upload example
import { uploadVideo } from "../utils/videos";

const handleUpload = async (file) => {
  const upload = await uploadVideo(
    file,
    (progress) => setUploadProgress(progress),
    () => {
      // Success callback
      fetchVideos();
    },
    (error) => {
      // Error callback
      console.error("Upload failed:", error);
    }
  );
};
```

---

#### Development Server instructions:
First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

#### Hosting and production:
This frontend and API is hosted using [Vercel](https://vercel.com/) but can also be hosted manually if required.

The official production instance runs at https://embedeon.oasislab.co.uk

---

