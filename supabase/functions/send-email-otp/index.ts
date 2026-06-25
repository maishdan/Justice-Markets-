import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userId, purpose = 'login' } = await req.json();

    if (!userId) {
      throw new Error("Missing userId");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Get user email
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("email, full_name")
      .eq("user_id", userId)
      .single();

    if (profileError || !profile) {
      throw new Error("User not found");
    }

    // Generate cryptographically secure 6-digit OTP
    const rand = new Uint32Array(1);
    crypto.getRandomValues(rand);
    const code = String(100000 + (rand[0] % 900000)).padStart(6, '0');

    // Store OTP with 10 minute expiry
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    
    const { error: otpError } = await supabase
      .from("user_otps")
      .insert({
        user_id: userId,
        code,
        purpose,
        expires_at: expiresAt,
        used: false
      });

    if (otpError) throw otpError;

    // Send email via Resend API
    if (!RESEND_API_KEY) {
      console.error("RESEND_API_KEY is not set");
      throw new Error("Email service not configured");
    }

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "JUSTICE AUTOMOTIVE KENYA <noreply@justiceultimateautomobiles.com>",
        to: [profile.email],
        subject: "Your Login Verification Code",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #ff0000; margin: 0; font-size: 24px;">JUSTICE AUTOMOTIVE KENYA</h1>
              <p style="color: #666; font-size: 14px; margin-top: 5px;">Security Verification</p>
            </div>

            <h2 style="color: #1a1a1a; font-size: 20px; text-align: center;">Two-Factor Authentication</h2>
            <p>Hello ${profile.full_name || ''},</p>
            <p>Your one-time verification code for logging in is:</p>
            <div style="background: #f8fafc; border: 2px dashed #ff0000; color: #ff0000; padding: 20px; text-align: center; font-size: 36px; font-weight: bold; letter-spacing: 8px; margin: 25px 0; border-radius: 8px;">
              ${code}
            </div>
            <p style="color: #666; font-size: 14px;">This code will expire in 10 minutes.</p>
            <p style="color: #666; font-size: 14px;">If you didn't request this code, please secure your account immediately.</p>

            <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
            <p style="color: #999; font-size: 11px; text-align: center;">
              JUSTICE AUTOMOTIVE KENYA - Security Team<br>
              Nairobi, Kenya | www.justiceultimateautomobiles.com
            </p>
          </div>
        `,
      }),
    });

    if (!emailResponse.ok) {
      const errorData = await emailResponse.text();
      console.error("Resend API error:", emailResponse.status, errorData);
      throw new Error(`Failed to send email: ${emailResponse.status}`);
    }

    // Log to audit trail
    await supabase.from("audit_logs").insert({
      user_id: userId,
      action: "otp_generated",
      metadata: { purpose, email: profile.email }
    });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "OTP sent to your email",
        expiresIn: 600 // seconds
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});