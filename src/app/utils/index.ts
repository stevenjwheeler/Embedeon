// Account exports
export {
  getAuthenticatedUser,
  registerUser,
  loginUser,
  resetPasswordEmail,
  completePasswordReset,
  validateResetToken,
  changeUserPassword,
  handleLogout,
  deleteUserAccount,
  resendEmailConfirmation
} from './accounts';

// Video management exports
export {
  fetchVideos,
  uploadVideo,
  deleteVideo
} from './videos';

// Supabase client export
export { supabase } from './supabase';