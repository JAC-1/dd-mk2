/**
 * Error handling utilities for API calls
 * Specifically handles Supabase auto-pause and network connectivity issues
 */

export interface ErrorDetails {
  type: "network" | "supabase_paused" | "server" | "unknown";
  message: string;
  userMessage: string;
  canRetry: boolean;
  suggestedAction?: string;
}

/**
 * Analyzes an error and returns user-friendly error details
 */
export function analyzeError(error: unknown): ErrorDetails {
  // Handle fetch errors (network issues)
  if (error instanceof TypeError && error.message === "fetch failed") {
    const cause = (error as any).cause;

    // Check for ENOTFOUND - likely Supabase auto-pause
    if (cause?.code === "ENOTFOUND" && cause?.hostname?.includes("supabase.co")) {
      return {
        type: "supabase_paused",
        message: `Supabase connection failed: ${cause.hostname}`,
        userMessage: "Database Connection Unavailable",
        canRetry: true,
        suggestedAction: "Your Supabase project may be paused. Please visit your Supabase dashboard to resume it, then try again.",
      };
    }

    // General network error
    return {
      type: "network",
      message: error.message,
      userMessage: "Network Connection Failed",
      canRetry: true,
      suggestedAction: "Please check your internet connection and try again.",
    };
  }

  // Handle AuthRetryableFetchError from Supabase
  if ((error as any)?.__isAuthError) {
    const authError = error as any;

    if (authError.status === 0) {
      return {
        type: "supabase_paused",
        message: "Supabase auth fetch failed with status 0",
        userMessage: "Database Connection Unavailable",
        canRetry: true,
        suggestedAction: "Your Supabase project may be paused. Please visit your Supabase dashboard to resume it, then try again.",
      };
    }
  }

  // Handle standard Error objects
  if (error instanceof Error) {
    // Check if error message suggests Supabase issues
    if (error.message.includes("supabase") || error.message.includes("ENOTFOUND")) {
      return {
        type: "supabase_paused",
        message: error.message,
        userMessage: "Database Connection Unavailable",
        canRetry: true,
        suggestedAction: "Your Supabase project may be paused. Please visit your Supabase dashboard to resume it, then try again.",
      };
    }

    return {
      type: "server",
      message: error.message,
      userMessage: error.message,
      canRetry: true,
    };
  }

  // Unknown error
  return {
    type: "unknown",
    message: String(error),
    userMessage: "An unexpected error occurred",
    canRetry: true,
  };
}

/**
 * Retry configuration
 */
export interface RetryConfig {
  maxRetries?: number;
  initialDelay?: number;
  maxDelay?: number;
  backoffMultiplier?: number;
}

const DEFAULT_RETRY_CONFIG: Required<RetryConfig> = {
  maxRetries: 3,
  initialDelay: 1000, // 1 second
  maxDelay: 10000, // 10 seconds
  backoffMultiplier: 2,
};

/**
 * Sleep utility for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Wraps an async function with retry logic
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  config: RetryConfig = {}
): Promise<T> {
  const { maxRetries, initialDelay, maxDelay, backoffMultiplier } = {
    ...DEFAULT_RETRY_CONFIG,
    ...config,
  };

  let lastError: unknown;
  let delay = initialDelay;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const errorDetails = analyzeError(error);

      // Don't retry if it's not retryable
      if (!errorDetails.canRetry || attempt === maxRetries) {
        throw error;
      }

      // Log retry attempt (can be removed in production)
      console.warn(
        `Attempt ${attempt + 1}/${maxRetries + 1} failed: ${errorDetails.message}. Retrying in ${delay}ms...`
      );

      // Wait before retrying
      await sleep(delay);

      // Exponential backoff
      delay = Math.min(delay * backoffMultiplier, maxDelay);
    }
  }

  throw lastError;
}

/**
 * Formats error details for display
 */
export function getErrorDisplayMessage(error: unknown): {
  title: string;
  message: string;
  action?: string;
} {
  const details = analyzeError(error);

  return {
    title: details.userMessage,
    message: details.type === "supabase_paused"
      ? "The database is currently unavailable. This usually happens when your Supabase project is paused due to inactivity."
      : details.message,
    action: details.suggestedAction,
  };
}
