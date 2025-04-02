import { toaster } from "@/components/ui/toaster";
import { supabase } from './supabase';

interface ReportData {
  embedLink: string;
  reason: string;
  email: string;
}

/**
 * Submits a content report to the database
 * @param reportData Report details including embed link, reason, and contact email
 * @returns Boolean indicating success or failure
 */
export const submitReport = async (reportData: ReportData): Promise<boolean> => {
  try {
    // Get current user if logged in (optional)
    const { data: { user } } = await supabase.auth.getUser();
    
    // Store the report in the database
    const { error } = await supabase
      .from('reports')
      .insert({
        user_id: user?.id ?? null, // Include user ID if logged in
        embed_link: reportData.embedLink,
        reason: reportData.reason,
        email: reportData.email
      });
      
    if (error) {
      throw error;
    }

    toaster.create({
      title: "Report submitted successfully.",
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

// Define FeedbackFormValues interface
interface FeedbackFormValues {
  message: string;
  email: string;
  feedbackType: string;
}

export const submitFeedback = async (data: FeedbackFormValues): Promise<boolean> => {
  try {
    // Get current user if logged in (optional)
    const { data: { user } } = await supabase.auth.getUser();
    
    // Store the feedback in the database
    const { error } = await supabase
      .from('feedback')
      .insert({
        user_id: user?.id ?? null, // Include user ID if logged in
        message: data.message,
        email: data.email,
        feedback_type: data.feedbackType
      });
      
    if (error) {
      throw error;
    }

    toaster.create({
      title: "Feedback submitted successfully.",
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