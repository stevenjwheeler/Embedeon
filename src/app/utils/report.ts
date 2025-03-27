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

export const submitFeedback = async (feedback: string): Promise<boolean> => {
  // not implemented
  return false;
};