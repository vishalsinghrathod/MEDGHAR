export interface SendSmsResult {
  success: boolean;
  message: string;
  requestId?: string;
  raw?: unknown;
}

const FAST2SMS_API_KEY =
  process.env.FAST2SMS_API_KEY ||
  "ooVIF2ADFq3feJmHAjJyI3caFFoEAEE8mGiFgGs9lwgZIoWUWzGMOS9aBhWWf4cm8OcCv6mRkkZkcn1z";

/**
 * Sends a real Indian Mobile SMS OTP using Fast2SMS DLT/OTP Quick Route.
 * @param phone 10-digit mobile number
 * @param otp 6-digit numeric OTP code
 */
export async function sendRealSmsOtp(phone: string, otp: string): Promise<SendSmsResult> {
  const cleanPhone = phone.replace(/[^\d]/g, "").slice(-10);
  if (cleanPhone.length !== 10) {
    return { success: false, message: "Invalid 10-digit phone number" };
  }

  const apiKey = (process.env.FAST2SMS_API_KEY || FAST2SMS_API_KEY).trim();
  if (!apiKey) {
    return { success: false, message: "Fast2SMS API Key not configured" };
  }

  try {
    // Fast2SMS OTP route (Quick SMS route with 'otp' variable)
    const response = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        authorization: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        variables_values: otp,
        route: "otp",
        numbers: cleanPhone,
      }),
    });

    const data = await response.json();

    if (data && data.return === true) {
      return {
        success: true,
        message: data.message?.[0] || "OTP SMS sent successfully to your phone.",
        requestId: data.request_id,
        raw: data,
      };
    }

    // Fallback: Try Quick transactional route if OTP template requires fallback
    const fallbackResponse = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        authorization: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        route: "q",
        message: `Your MED GHAR verification OTP is ${otp}. Valid for 10 minutes. Do not share with anyone.`,
        flash: 0,
        numbers: cleanPhone,
      }),
    });

    const fallbackData = await fallbackResponse.json();
    if (fallbackData && fallbackData.return === true) {
      return {
        success: true,
        message: "OTP SMS delivered successfully.",
        requestId: fallbackData.request_id,
        raw: fallbackData,
      };
    }

    return {
      success: false,
      message: data.message?.[0] || fallbackData.message?.[0] || "SMS Gateway delivery failed",
      raw: { data, fallbackData },
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "SMS dispatch connection error",
    };
  }
}
