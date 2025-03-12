import { toaster } from "@/components/ui/toaster";
import { supabase } from './supabase';

/**
 * Checks if a user is currently authenticated
 * @returns User object if authenticated, null if not
 */
export const getAuthenticatedUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
  } catch (error) {
    console.error('Auth error:', error);
    return null;
  }
};

/**
 * Registers a new user with Supabase
 * @param email User's email address
 * @param password User's chosen password
 * @param onSuccess Optional callback function to execute on successful registration
 * @returns Boolean indicating success or failure
 */
export const registerUser = async (
  email: string, 
  password: string,
  onSuccess?: () => void
) => {
  try {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      throw error;
    }

    toaster.create({
      title: "Registration successful. You are now logged in.",
      type: "success",
    });
    
    if (onSuccess) onSuccess();
    return true;
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    toaster.create({
      title: errorMessage,
      type: "error",
    });
    return false;
  }
};

/**
 * Logs in an existing user
 * @param email User's email address
 * @param password User's password
 * @param onSuccess Optional callback function to execute on successful login
 * @returns Boolean indicating success or failure
 */
export const loginUser = async (
  email: string, 
  password: string,
  onSuccess?: () => void
) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw error;
    }
    
    // Check if user is marked as deleted
    if (data.user?.user_metadata?.deleted_at) {
      // Log them out immediately
      await supabase.auth.signOut();
      throw new Error('This account has been marked as deleted. Please register a new account.');
    }
    
    if (onSuccess) onSuccess();
    toaster.create({
      title: "Successfully logged in. Welcome back!",
      type: "success",
    });
    return true;
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    toaster.create({
      title: errorMessage,
      type: "error",
    });
    return false;
  }
};

/**
 * Changes a user's password
 * @param currentPassword User's current password for verification
 * @param newPassword New password to set
 * @param onSuccess Optional callback function to execute on successful password change
 * @returns Boolean indicating success or failure
 */
export const changeUserPassword = async (
  currentPassword: string,
  newPassword: string,
  onSuccess?: () => void
) => {
  try {
    // First verify the current password by signing in with it
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: (await supabase.auth.getUser()).data.user?.email || '',
      password: currentPassword,
    });
    
    if (signInError) {
      throw new Error('Current password is incorrect');
    }
    
    // Update the password
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (updateError) {
      throw updateError;
    }

    toaster.create({
      title: "Password changed successfully",
      type: "success",
    });
    
    if (onSuccess) onSuccess();
    return true;
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    toaster.create({
      title: errorMessage,
      type: "error",
    });
    return false;
  }
};

/**
 * Logs out the current user
 * @param setIsLoggedIn Optional state setter function to update UI login state
 */
export const handleLogout = async (setIsLoggedIn?: (isLoggedIn: boolean) => void) => {
  try {
    // Use Supabase signOut to properly clear the session
    await supabase.auth.signOut();
    
    // Remove the token from localStorage
    localStorage.removeItem("token");
    
    toaster.create({
      title: 'Logged out successfully',
      type: 'success',
    });
    
    // If setIsLoggedIn function is provided, use it to update the login state
    if (setIsLoggedIn) {
      setIsLoggedIn(false);
    } else {
      // Fallback to page reload if no state setter is provided
      window.location.reload();
    }
  } catch (error) {
    console.error('Logout error:', error);
    toaster.create({
      title: 'Error during logout. Please try again.',
      type: 'error',
    });
  }
};

/**
 * Deletes the user's account including all related data
 * @param setIsLoggedIn Optional state setter function to update UI login state
 * @returns Boolean indicating success or failure
 */
export const deleteUserAccount = async (setIsLoggedIn?: (isLoggedIn: boolean) => void) => {
  try {
    // Step 1: Get the current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      throw new Error('Authentication required. Please log in again.');
    }
    
    // Step 2: Get all the user's videos
    const { data: videos, error: videosError } = await supabase
      .from('uploads')
      .select('generated_name')
      .eq('user_id', user.id);
      
    if (videosError) {
      throw videosError;
    }
    
    // Step 3: Delete files from storage if they exist
    if (videos && videos.length > 0) {
      const filePaths = videos.map(video => `${user.id}/${video.generated_name}`);
      
      const { error: storageError } = await supabase.storage
        .from('videos')
        .remove(filePaths);
      
      if (storageError) {
        console.error('Storage deletion error:', storageError);
        // Continue even if storage deletion has issues
      }
    }
    
    // Step 4: Delete all user's database records
    const { error: dbError } = await supabase
      .from('uploads')
      .delete()
      .eq('user_id', user.id);
      
    if (dbError) {
      throw dbError;
    }
    
    // Step 5: Mark the user's auth record as deleted
    const { error: deleteUserError } = await supabase.auth.updateUser({
      data: { 
        deleted_at: new Date().toISOString(),
        is_deleted: true
      }
    });

    if (deleteUserError) {
      throw deleteUserError;
    }

    toaster.create({
      title: "Account deleted successfully",
      type: "success",
    });

    // Log the user out after successful account deletion
    await handleLogout(setIsLoggedIn);
    return true;
  } catch (error: unknown) {
    console.log('Delete account error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    toaster.create({
      title: errorMessage,
      type: "error",
    });
    return false;
  }
};