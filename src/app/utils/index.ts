// Account exports
export {
    getAuthenticatedUser,
    registerUser,
    loginUser,
    changeUserPassword,
    handleLogout,
    deleteUserAccount
  } from './accounts';
  
  // Video management exports
  export {
    fetchVideos,
    uploadVideo,
    deleteVideo
  } from './videos';

  // Supabase client export
  export { supabase } from './supabase';