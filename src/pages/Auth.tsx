import { useState, useEffect, useRef } from "react"; /* eslint-disable react/no-unknown-property, react-native/no-inline-styles */
import type { Session } from "@supabase/supabase-js";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Facebook, Instagram, Linkedin, ArrowLeft, Mail, Chrome, Eye, EyeOff, Lock, UserPlus } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { toast as sonnerToast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SuspendedUserModal } from "@/components/SuspendedUserModal";
import { TwoFactorDialog } from "@/components/TwoFactorDialog";

import { useSecurityLogger } from "@/hooks/useSecurityLogger";
import { useTurnstile } from "@/hooks/useTurnstile";
import authBg from "@/assets/auth-bg.jpg";
import carLotOverlay from "@/assets/car-lot-overlay.jpg";
import maintenanceGif from "@/assets/maintenance.gif";
import googleIcon from "@/assets/google-icon.svg";
import githubIcon from "@/assets/github-icon.svg";
import facebookIcon from "@/assets/facebook-icon.svg";
import kenyaLocations from "@/data/kenya-locations.json";
import { Combobox } from "@/components/ui/combobox";
import { PhoneInputWithCountryCode } from "@/components/PhoneInputWithCountryCode";
import HolidayBanner from "@/components/HolidayBanner";
import { Snowfall } from "@/components/SeasonalEffects";
import useDisableRightClick from "@/hooks/useDisableRightClick";

const TURNSTILE_SITE_KEY = "0x4AAAAAACB3OcIZy30ifRMd";

const Auth = () => {
  useDisableRightClick();
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showSuspendedModal, setShowSuspendedModal] = useState(false);
  const [suspensionReason, setSuspensionReason] = useState("");
  const [suspendedUntil, setSuspendedUntil] = useState<string>();
  const [show2FADialog, setShow2FADialog] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [pendingUserEmail, setPendingUserEmail] = useState("");
  const [available2FAMethods, setAvailable2FAMethods] = useState({ email: true, totp: false, fingerprint: false, whatsapp: true });
  const [preferred2FAMethod, setPreferred2FAMethod] = useState("email_otp");
  const [otpTimeLeft, setOtpTimeLeft] = useState(600); // 10 minutes in seconds
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const oauthSearch = searchParams.toString();
  const oauthCallbackHandledRef = useRef<string | null>(null);
  const { toast } = useToast();
  const { logLoginAttempt, logSuspiciousActivity } = useSecurityLogger();
  const userIpRef = useRef<string | null>(null);
  
  // Turnstile CAPTCHA hooks for login and signup
  const loginTurnstile = useTurnstile(TURNSTILE_SITE_KEY);
  const signupTurnstile = useTurnstile(TURNSTILE_SITE_KEY);

  // Login form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Registration form
  const [regFullName, setRegFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [gender, setGender] = useState<string[]>([]);
  const [countyCity, setCountyCity] = useState("");
  const [exactLocation, setExactLocation] = useState("");
  const [preferredContact, setPreferredContact] = useState("email");
  const [availableTowns, setAvailableTowns] = useState<string[]>([]);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [countryCode, setCountryCode] = useState("+254"); // Default to Kenya
  const [regAccountType, setRegAccountType] = useState("buyer"); // "buyer" or "vendor"

  const [maintenanceMode, setMaintenanceMode] = useState<{
    is_active: boolean;
    end_time: string | null;
    message: string;
  } | null>(null);
  const [maintenanceCountdown, setMaintenanceCountdown] = useState("");


  // Fetch user's public IP on mount
  useEffect(() => {
    fetch("https://api.ipify.org?format=json")
      .then(res => res.json())
      .then(data => { userIpRef.current = data.ip; })
      .catch(() => { userIpRef.current = null; });
  }, []);

  useEffect(() => {
    // Check maintenance once on mount, don't check repeatedly
    checkMaintenanceMode();
    
    // Check for password reset success
    const resetSuccess = searchParams.get("reset");
    if (resetSuccess === "success") {
      toast({
        title: "Password Reset Successful",
        description: "Your password has been reset. Please login with your new password.",
      });
      // Clear the URL parameter
      window.history.replaceState({}, document.title, "/auth");
    }
    
  }, []);

  useEffect(() => {
    if (maintenanceMode?.is_active && maintenanceMode.end_time) {
      const interval = setInterval(() => {
        const now = new Date().getTime();
        const end = new Date(maintenanceMode.end_time!).getTime();
        const distance = end - now;

        if (distance < 0) {
          clearInterval(interval);
          setMaintenanceCountdown("System is back online!");
          checkMaintenanceMode();
          return;
        }

        const hours = Math.floor(distance / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        setMaintenanceCountdown(`${hours}h ${minutes}m ${seconds}s`);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [maintenanceMode]);

  const checkMaintenanceMode = async () => {
    try {
      const { data, error } = await supabase
        .from("system_maintenance")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) {
        const endTime = new Date(data.end_time);
        const now = new Date();
        if (endTime > now) {
          setMaintenanceMode({
            is_active: true,
            end_time: data.end_time,
            message: data.message || "System under maintenance. Please check back later."
          });
        } else {
          setMaintenanceMode(null);
        }
      } else {
        setMaintenanceMode(null);
      }
    } catch (error) {
      setMaintenanceMode(null);
    }
  };

  useEffect(() => {
    // Update available towns when county changes
    if (countyCity) {
      const county = kenyaLocations.counties.find((c: any) => c.name === countyCity);
      setAvailableTowns(county?.towns || []);
      setExactLocation(""); // Reset town when county changes
    }
  }, [countyCity]);

  // OTP countdown timer
  useEffect(() => {
    if (show2FADialog && otpTimeLeft > 0) {
      const timer = setInterval(() => {
        setOtpTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            toast({
              title: "OTP Expired",
              description: "Your verification code has expired. Please request a new one.",
              variant: "destructive",
            });
            setShow2FADialog(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [show2FADialog, otpTimeLeft]);

  // Reset OTP timer when dialog opens
  useEffect(() => {
    if (show2FADialog) {
      setOtpTimeLeft(600); // Reset to 10 minutes
    }
  }, [show2FADialog]);

  // Scroll register form to top when switching to sign up
  useEffect(() => {
    if (isSignUp) {
      const signUpContainer = document.querySelector('.sign-up-container');
      if (signUpContainer) {
        signUpContainer.scrollTop = 0;
      }
    }
  }, [isSignUp]);

  // Google OAuth login - redirects to dashboard after success
  // Google OAuth login - redirects dynamically based on platform
const handleGoogleLogin = async () => {
  toast({
    title: "Coming Soon",
    description: "Sign up and Login coming soon. Please contact us directly for assistance.",
  });
};

const handleGitHubLogin = async () => {
  toast({
    title: "Coming Soon",
    description: "Sign up and Login coming soon. Please contact us directly for assistance.",
  });
};

const handleFacebookLogin = async () => {
  toast({
    title: "Coming Soon",
    description: "Sign up and Login coming soon. Please contact us directly for assistance.",
  });
};

  // Admin emails - these users always get admin role
  const ADMIN_EMAILS = [
    'daniwesttechnologies@gmail.com',
    'justicevincentt@gmail.com'
  ];

  // Handle OAuth callback (PKCE + legacy implicit) once per callback URL
  useEffect(() => {
    const currentSearchParams = new URLSearchParams(oauthSearch);
    const isGoogleCallback = currentSearchParams.get("google_callback") === "true";
    const isGitHubCallback = currentSearchParams.get("github_callback") === "true";
    const isFacebookCallback = currentSearchParams.get("facebook_callback") === "true";
    const hasOAuthCode = Boolean(currentSearchParams.get("code"));
    const hasOAuthError = Boolean(currentSearchParams.get("error") || currentSearchParams.get("error_description"));
    const hasLegacyHashToken = window.location.hash.includes("access_token");

    const isOAuthCallback =
      isGoogleCallback ||
      isGitHubCallback ||
      isFacebookCallback ||
      hasOAuthCode ||
      hasLegacyHashToken ||
      hasOAuthError;

    if (!isOAuthCallback) {
      return;
    }

    const callbackKey = `${window.location.pathname}?${oauthSearch}#${window.location.hash}`;
    if (oauthCallbackHandledRef.current === callbackKey) {
      return;
    }
    oauthCallbackHandledRef.current = callbackKey;

    const callbackProvider = isFacebookCallback
      ? "facebook"
      : isGitHubCallback
      ? "github"
      : isGoogleCallback
      ? "google"
      : null;

    let isActive = true;
    let handled = false;

    const cleanupCallbackUrl = () => {
      if (window.location.pathname === "/auth") {
        window.history.replaceState({}, document.title, "/auth");
      }
    };

    const processOAuthSession = async (session: Session) => {
      const userEmail = session.user.email?.toLowerCase() || "";
      const isAdmin = ADMIN_EMAILS.includes(userEmail);
      const sessionProvider = session.user.app_metadata?.provider as string | undefined;
      const authProvider = callbackProvider || sessionProvider || "google";
      const oauthName =
        session.user.user_metadata?.full_name ||
        session.user.user_metadata?.name ||
        session.user.email?.split("@")[0] ||
        "User";
      const oauthAvatar =
        session.user.user_metadata?.avatar_url ||
        session.user.user_metadata?.picture;

      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id, full_name, password_set, auth_provider")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (!existingProfile) {
        await supabase.from("profiles").insert({
          user_id: session.user.id,
          email: session.user.email || "",
          full_name: oauthName,
          phone: "",
          avatar_url: oauthAvatar,
          is_online: true,
          last_seen: new Date().toISOString(),
          password_set: false,
          auth_provider: authProvider,
        });

        const assignedRole = isAdmin ? "admin" : "customer";
        await supabase.from("user_roles").upsert(
          {
            user_id: session.user.id,
            role: assignedRole,
          },
          { onConflict: "user_id,role", ignoreDuplicates: true }
        );

        supabase.functions
          .invoke("send-welcome-email", {
            body: { email: session.user.email, name: oauthName, authProvider },
          })
          .catch(() => {});
      } else {
        supabase
          .from("profiles")
          .update({ is_online: true, last_seen: new Date().toISOString() })
          .eq("user_id", session.user.id)
          .then(() => {});
      }

      const loginSound = new Audio("/sounds/notification.mp3");
      loginSound.volume = 0.5;
      loginSound.play().catch(() => {});

      const { data: roleRows } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id);

      if (isAdmin) {
        await supabase
          .from("user_roles")
          .upsert({ user_id: session.user.id, role: "admin" }, { onConflict: "user_id,role", ignoreDuplicates: true });
      }

      const isAdminUser =
        isAdmin ||
        Boolean(roleRows?.some((row) => row.role === "admin"));
      
      // Determine specific staff role for routing
      const staffRole = roleRows?.find((row) => ["hr_manager", "hr_staff", "sales_manager", "sales_rep", "marketing_manager", "marketing_staff", "ceo", "system_administrator"].includes(row.role))?.role;
      const isStaffUser = !isAdminUser && Boolean(roleRows?.some((row) => row.role === "staff") || staffRole);
      const isHRStaff = staffRole && (staffRole.includes("hr") || staffRole === "ceo");
      const isSalesStaff = staffRole && (staffRole.includes("sales") || staffRole.includes("marketing"));
      
      const displayName = existingProfile?.full_name || oauthName || session.user.email;
      const roleLabel = isAdminUser ? "admin" : isStaffUser ? "staff" : "customer";

      sonnerToast.success(`Welcome back, ${displayName}! 🎉`, {
        description: `Logged in as ${roleLabel}`,
      });

      if (isActive) {
        let dest = "/customer-dashboard";
        if (isAdminUser) dest = "/admin-dashboard";
        else if (isHRStaff) dest = "/hr-dashboard";
        else if (isSalesStaff) dest = "/sales-dashboard";
        else if (isStaffUser) dest = "/staff-dashboard";
        navigate(dest, { replace: true });
      }
    };

    const handleAuthFailure = async (message: string) => {
      await supabase.auth.signOut({ scope: "local" });
      cleanupCallbackUrl();

      if (isActive) {
        setLoading(false);
        toast({
          title: "Login Failed",
          description: message,
          variant: "destructive",
        });
      }
    };

    const tryHandleSession = async (session: Session | null) => {
      if (!isActive || handled || !session?.user) return;

      handled = true;

      try {
        await processOAuthSession(session);
      } catch (error: any) {
        console.error("OAuth callback error:", error);
        await handleAuthFailure(error?.message || "Could not establish session. Please try again.");
      } finally {
        cleanupCallbackUrl();
        if (isActive) {
          setLoading(false);
        }
      }
    };

    setLoading(true);

    if (hasOAuthError) {
      const oauthError =
        currentSearchParams.get("error_description") ||
        currentSearchParams.get("error") ||
        "OAuth provider rejected the login request.";
      void handleAuthFailure(oauthError);
      return () => {
        isActive = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isActive || handled) return;
      if (event === "SIGNED_IN" || event === "INITIAL_SESSION") {
        void tryHandleSession(session);
      }
    });

    const bootstrapTimer = window.setTimeout(async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      await tryHandleSession(session);

      if (!handled && isActive) {
        await handleAuthFailure("Could not establish OAuth session. Please try again.");
      }
    }, 300);

    return () => {
      isActive = false;
      window.clearTimeout(bootstrapTimer);
      subscription.unsubscribe();
    };
  }, [navigate, oauthSearch, toast]);

  // Password strength checker
  const checkPasswordStrength = (pwd: string) => {
    const minLength = pwd.length >= 8;
    const hasUpperCase = /[A-Z]/.test(pwd);
    const hasLowerCase = /[a-z]/.test(pwd);
    const hasNumber = /\d/.test(pwd);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd);

    const score =
      Number(minLength) +
      Number(hasUpperCase) +
      Number(hasLowerCase) +
      Number(hasNumber) +
      Number(hasSpecialChar);

    if (score < 3) return "weak";
    if (score < 5) return "medium";
    return "strong";
  };

  const passwordStrength = checkPasswordStrength(regPassword);

  const completeLogin = async (userId: string, userName?: string, userEmail?: string) => {
    try {
      // Log successful login with IP
      logLoginAttempt(userEmail || email, true, userIpRef.current || undefined);

      // Play login success sound
      const loginSound = new Audio('/sounds/notification.mp3');
      loginSound.volume = 0.5;
      loginSound.play().catch(() => {});

      // Update profile (fire-and-forget, don't block login)
      supabase
        .from("profiles")
        .update({
          is_online: true,
          last_seen: new Date().toISOString(),
          login_attempts: 0
        })
        .eq("user_id", userId)
        .then(() => {});

      // Get display name from profile if not provided
      let displayName = userName || "User";
      let actualEmail = (userEmail || '').toLowerCase();

      if (!userName || !userEmail) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("full_name, email")
          .eq("user_id", userId)
          .maybeSingle();
        
        if (profileData) {
          displayName = userName || profileData.full_name || "User";
          actualEmail = (userEmail || profileData.email || '').toLowerCase();
        }
      }

      const isAdminEmail = ADMIN_EMAILS.includes(actualEmail);
      
      // If admin email, ensure admin role exists
      if (isAdminEmail) {
        await supabase
          .from("user_roles")
          .upsert({ user_id: userId, role: "admin" }, { onConflict: "user_id,role", ignoreDuplicates: true });
      }
      
      // Fetch current roles
      const { data: roleRows } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);

      const isAdmin =
        isAdminEmail ||
        Boolean(roleRows?.some((row) => row.role === "admin"));
      
      // Determine specific staff role for routing
      const staffRole = roleRows?.find((row) => ["hr_manager", "hr_staff", "sales_manager", "sales_rep", "marketing_manager", "marketing_staff", "ceo", "system_administrator"].includes(row.role))?.role;
      const isStaff = !isAdmin && Boolean(roleRows?.some((row) => row.role === "staff") || staffRole);
      const isHRStaff = staffRole && (staffRole.includes("hr") || staffRole === "ceo");
      const isSalesStaff = staffRole && (staffRole.includes("sales") || staffRole.includes("marketing"));
      
      sonnerToast.success(`Welcome back, ${displayName}! 🎉`, {
        description: `Logged in as ${isAdmin ? "admin" : isStaff ? "staff" : "customer"}`,
      });

      let dest = "/customer-dashboard";
      if (isAdmin) dest = "/admin-dashboard";
      else if (isHRStaff) dest = "/hr-dashboard";
      else if (isSalesStaff) dest = "/sales-dashboard";
      else if (isStaff) dest = "/staff-dashboard";
      navigate(dest, { replace: true });
    } catch (error: any) {
      console.error("completeLogin error:", error);
      try {
        const { data: roleRows } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", userId);
        const isAdmin = Boolean(roleRows?.some((row) => row.role === "admin"));
        const staffRole = roleRows?.find((row) => ["hr_manager", "hr_staff", "sales_manager", "sales_rep", "marketing_manager", "marketing_staff", "ceo", "system_administrator"].includes(row.role))?.role;
        const isStaff = !isAdmin && Boolean(roleRows?.some((row) => row.role === "staff") || staffRole);
        const isHR = staffRole && (staffRole.includes("hr") || staffRole === "ceo");
        const isSales = staffRole && (staffRole.includes("sales") || staffRole.includes("marketing"));
        let dest = "/customer-dashboard";
        if (isAdmin) dest = "/admin-dashboard";
        else if (isHR) dest = "/hr-dashboard";
        else if (isSales) dest = "/sales-dashboard";
        else if (isStaff) dest = "/staff-dashboard";
        navigate(dest, { replace: true });
      } catch {
        navigate("/customer-dashboard", { replace: true });
      }
    }
  };

  const verify2FA = async () => {
    if (!pendingUserId || !twoFactorCode) {
      toast({
        title: "Error",
        description: "Please enter the verification code",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Check if user has TOTP enabled
      if (preferred2FAMethod === "totp" && available2FAMethods.totp) {
        // Verify TOTP code using edge function
        const { data: totpResult, error: totpError } = await supabase.functions.invoke(
          'verify-totp-login',
          {
            body: {
              userId: pendingUserId,
              code: twoFactorCode
            }
          }
        );

        if (totpError || !totpResult?.success) {
          await logSuspiciousActivity(
            "Invalid TOTP Code",
            `Failed TOTP verification for user ${pendingUserId}`,
            undefined,
            { code: twoFactorCode }
          );
          
          toast({
            title: "Invalid Code",
            description: "The authenticator code is incorrect or expired",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }

        // TOTP verified successfully
        setShow2FADialog(false);
        await completeLogin(pendingUserId, undefined, pendingUserEmail);
        return;
      }

      // Email OTP verification (existing logic)
      const { data: twoFAData, error: twoFAError } = await supabase
        .from("two_factor_auth")
        .select("*")
        .eq("user_id", pendingUserId)
        .eq("code", twoFactorCode)
        .eq("verified", false)
        .gte("expires_at", new Date().toISOString())
        .maybeSingle();

      if (twoFAError || !twoFAData) {
        await logSuspiciousActivity(
          "Invalid 2FA Code",
          `Failed 2FA verification for user ${pendingUserId}`,
          undefined,
          { code: twoFactorCode }
        );
        
        toast({
          title: "Invalid Code",
          description: "The verification code is incorrect or expired",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      // Mark code as verified
      await supabase
        .from("two_factor_auth")
        .update({ verified: true })
        .eq("id", twoFAData.id);

      setShow2FADialog(false);
      await completeLogin(pendingUserId, undefined, pendingUserEmail);
    } catch (error: any) {
      toast({
        title: "Verification Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getSuspensionDuration = (): number => {
    return 60; // 1 hour suspension
  };

  const getEscalationReason = (isBlocked: boolean): string => {
    if (isBlocked) {
      return "Account blocked due to repeated failed login attempts after suspension period. Contact administrator for assistance.";
    }
    return "Account suspended for 1 hour due to 3 failed login attempts.";
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Coming Soon",
      description: "Sign up and Login coming soon. Please contact us directly for assistance.",
      variant: "default",
    });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regPassword !== regConfirmPassword) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: regEmail,
        password: regPassword,
        options: {
          data: {
            full_name: regFullName,
            phone: `${countryCode} ${regPhone}`,
            county: countyCity,
            account_type: regAccountType
          }
        }
      });
      if (error) throw error;

      if (data.user) {
        await supabase.from("profiles").upsert({
          user_id: data.user.id,
          email: regEmail,
          full_name: regFullName,
          phone: `${countryCode} ${regPhone}`,
          county: countyCity,
        });

        const assignedRole = regAccountType === "vendor" ? "vendor" : "customer";
        await supabase.from("user_roles").upsert({
          user_id: data.user.id,
          role: assignedRole,
        }, { onConflict: "user_id,role", ignoreDuplicates: true });

        setShowSuccessDialog(true);
      }
    } catch (err: any) {
      toast({ title: "Registration Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // Snowfall is now handled by the SeasonalEffects component

  if (maintenanceMode?.is_active) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-primary/90 to-primary/80 p-4">
        <Card className="w-full max-w-md shadow-2xl">
          <CardContent className="pt-8 pb-8 space-y-6">
            <div className="text-center space-y-4">
              <img 
                src={maintenanceGif} 
                alt="System under maintenance" 
                className="w-40 h-40 mx-auto object-contain"
              />
              <h2 className="text-2xl font-bold text-foreground">System Under Maintenance</h2>
              <p className="text-muted-foreground">{maintenanceMode.message}</p>
              
              {maintenanceCountdown && (
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Estimated time remaining:</p>
                  <p className="text-3xl font-bold text-primary">{maintenanceCountdown}</p>
                </div>
              )}
              
              <p className="text-sm text-muted-foreground">
                We apologize for the inconvenience. Our team is working hard to improve your experience.
              </p>
            </div>

            <div className="flex gap-2">
              <Button 
                onClick={() => navigate("/")} 
                variant="outline" 
                className="flex-1"
              >
                Back to Home
              </Button>
              <Button 
                onClick={() => navigate("/catalogue")} 
                className="flex-1"
              >
                See Catalogue
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div
        className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-cover bg-center relative"
        style={{ backgroundImage: `url(${authBg})` }}
      >
        <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
        
        <div
          className={`glass-strong rounded-lg shadow-2xl max-w-4xl w-full min-h-[600px] md:max-h-[95vh] overflow-hidden relative transition-all duration-700 z-10 ${
            isSignUp ? "auth-panel-active" : ""
          }`}
        >
          {/* Sign In Form */}
          <div className="auth-form-container sign-in-container absolute top-0 left-0 w-full md:w-1/2 h-full flex items-center justify-center z-20 transition-all duration-700 overflow-y-auto md:overflow-hidden">
            <form onSubmit={handleLogin} className="bg-white dark:bg-zinc-900 rounded-none p-6 md:p-12 flex flex-col items-center justify-center text-center space-y-4 md:space-y-6 w-full max-w-md my-4 md:my-0 shadow-2xl border border-border">
              <h1 className="text-4xl font-bold mb-6 text-foreground">Sign In</h1>
              <Input 
                type="email" 
                placeholder="Email Address"
                className="h-12 px-4 bg-zinc-50 dark:bg-zinc-800 border border-border focus:ring-red-500"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <div className="relative w-full">
                <Input 
                  type={showLoginPassword ? "text" : "password"} 
                  placeholder="Password" 
                  className="h-12 px-4 bg-zinc-50 dark:bg-zinc-800 border border-border focus:ring-red-500 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showLoginPassword ? "Hide password" : "Show password"}
                >
                  {showLoginPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>

              <Link to="/reset-password" id="forgot-password-link" className="text-sm text-muted-foreground hover:text-red-600 transition-colors">
                Forgot Password?
              </Link>
              <Button 
                type="submit" 
                disabled={loading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-lg py-6 rounded-none shadow-lg transition-all duration-200"
              >
                Access Portal
              </Button>
            </form>
          </div>

          {/* Sign Up Form */}
          <div className="auth-form-container sign-up-container absolute top-0 left-0 w-full md:w-1/2 h-full z-10 md:opacity-0 transition-all duration-700 overflow-y-auto bg-white dark:bg-zinc-900">
            <form onSubmit={handleRegister} className="p-4 md:p-12 flex flex-col text-center space-y-2 md:space-y-4 w-full max-w-md mt-4 mb-4 mx-auto border border-border shadow-2xl">
              <h1 className="text-3xl font-bold mb-4 text-foreground tracking-tight">Create Account</h1>
              
              <Input 
                type="text" 
                placeholder="Full Name" 
                className="h-12 bg-zinc-50 dark:bg-zinc-800 border-border"
                value={regFullName}
                onChange={(e) => setRegFullName(e.target.value)}
                required
              />
              <Input 
                type="email" 
                placeholder="Email Address"
                className="h-12 bg-zinc-50 dark:bg-zinc-800 border-border"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                required
              />
              <PhoneInputWithCountryCode
                value={regPhone}
                onChange={setRegPhone}
                countryCode={countryCode}
                onCountryCodeChange={setCountryCode}
                placeholder="Phone number"
                required
              />
              
              <div className="w-full space-y-1">
                <div className="relative">
                  <Input 
                    type={showRegPassword ? "text" : "password"} 
                    placeholder="Create Password"
                    className="h-12 bg-zinc-50 dark:bg-zinc-800 border-border pr-10"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showRegPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="relative w-full">
                <Input 
                  type={showRegConfirmPassword ? "text" : "password"} 
                  placeholder="Confirm Password" 
                  className="h-12 bg-zinc-50 dark:bg-zinc-800 border-border pr-10"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <div className="w-full text-left space-y-1 mt-1">
                <Label className="text-xs text-muted-foreground uppercase font-bold">Account Type *</Label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setRegAccountType("buyer")}
                    className={`py-2.5 px-3 rounded-lg text-xs font-bold uppercase border transition-all ${
                      regAccountType === "buyer"
                        ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                        : "bg-zinc-50 dark:bg-zinc-800 border-border text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    🛒 Buyer (Shopper)
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegAccountType("vendor")}
                    className={`py-2.5 px-3 rounded-lg text-xs font-bold uppercase border transition-all ${
                      regAccountType === "vendor"
                        ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                        : "bg-zinc-50 dark:bg-zinc-800 border-border text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    🏪 Seller / Vendor
                  </button>
                </div>
              </div>

              <div className="w-full text-left space-y-1 mt-2">
                <Label className="text-xs text-muted-foreground uppercase font-bold">Location (County)</Label>
                <Combobox
                  options={kenyaLocations.counties.map((county: any) => county.name)}
                  value={countyCity}
                  onValueChange={setCountyCity}
                  placeholder="Select County"
                />
              </div>

              <div className="w-full flex items-start space-x-2 pt-2">
                <Checkbox
                  id="terms"
                  checked={termsAccepted}
                  onCheckedChange={(checked) => setTermsAccepted(checked === true)}
                  required
                />
                <Label htmlFor="terms" className="text-[10px] text-muted-foreground cursor-pointer leading-tight text-left">
                  By registering, I agree to the <a href="/terms" className="text-emerald-600 font-bold hover:underline">Terms of Use</a> and <a href="/privacy" className="text-emerald-600 font-bold hover:underline">Privacy Policy</a>.
                </Label>
              </div>

              <Button 
                type="submit" 
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-lg py-6 rounded-none shadow-lg mt-4 transition-all duration-200"
              >
                Complete Registration
              </Button>
            </form>
          </div>

          {/* Overlay Container - Hidden on Mobile */}
          <div className="overlay-container hidden md:block absolute top-0 left-1/2 w-1/2 h-full overflow-hidden transition-transform duration-700 z-30">
            <div className="overlay relative left-[-100%] h-full w-[200%] transform transition-transform duration-700 flex">
              {/* Left Overlay - Shows on Register (with car lot image) */}
              <div 
                className="overlay-panel overlay-left absolute flex items-center justify-center flex-col px-12 text-center top-0 h-full w-1/2 transform transition-transform duration-700 bg-cover bg-center"
                style={{ backgroundImage: `url(${carLotOverlay})` }}
              >
                <div className="absolute inset-0 bg-gradient-to-b from-primary/60 via-primary/50 to-primary/70 backdrop-blur-[2px]" />
                <div className="relative z-10">
                  <h1 className="text-4xl font-bold text-white mb-6">
                    Enterprise Access Portal
                  </h1>
                  <p className="text-lg text-white mb-8">
                    Securely access your client dashboard and manage your automotive portfolio.
                  </p>
                  <Button
                    variant="outline"
                    size="lg"
                    className="bg-white text-primary border-white hover:bg-zinc-100 font-bold px-10 py-6 text-lg"
                    onClick={() => setIsSignUp(false)}
                    type="button"
                  >
                    Sign In
                  </Button>
                </div>
              </div>

              {/* Right Overlay - Shows on Login (with car lot image) */}
              <div 
                className="overlay-panel overlay-right absolute right-0 flex items-center justify-center flex-col px-12 text-center top-0 h-full w-1/2 transform transition-transform duration-700 bg-cover bg-center"
                style={{ backgroundImage: `url(${carLotOverlay})` }}
              >
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                <div className="relative z-10">
                  <h1 className="text-4xl font-bold text-white mb-6">
                    Client Registration Portal
                  </h1>
                  <p className="text-lg text-white mb-8">
                    Join our exclusive network and unlock premium automotive acquisition tools.
                  </p>
                  <Button
                    variant="outline"
                    size="lg"
                    className="bg-red-600 text-white border-red-600 hover:bg-red-700 font-bold px-10 py-6 text-lg"
                    onClick={() => setIsSignUp(true)}
                    type="button"
                  >
                    Register Account
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Toggle Buttons */}
          <div className="md:hidden absolute top-4 right-4 z-50 flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={!isSignUp ? "default" : "outline"}
              onClick={() => setIsSignUp(false)}
              className="text-xs shadow-[0_4px_12px_rgba(0,0,0,0.4)] hover:shadow-[0_6px_16px_rgba(0,0,0,0.6)] transform hover:scale-105 transition-all duration-300"
            >
              Sign In
            </Button>
            <Button
              type="button"
              size="sm"
              variant={isSignUp ? "default" : "outline"}
              onClick={() => setIsSignUp(true)}
              className="text-xs shadow-[0_4px_12px_rgba(0,0,0,0.4)] hover:shadow-[0_6px_16px_rgba(0,0,0,0.6)] transform hover:scale-105 transition-all duration-300"
            >
              Sign Up
            </Button>
          </div>

          <style>{`
            /* Desktop Animations */
            @media (min-width: 768px) {
              .auth-panel-active .sign-in-container {
                transform: translateX(100%);
              }
              .auth-panel-active .sign-up-container {
                transform: translateX(100%);
                opacity: 1;
                z-index: 25;
              }
              .auth-panel-active .overlay-container {
                transform: translateX(-100%);
              }
              .auth-panel-active .overlay {
                transform: translateX(50%);
              }
              .auth-panel-active .overlay-left {
                transform: translateX(0);
              }
              .auth-panel-active .overlay-right {
                transform: translateX(20%);
              }
              .overlay-left {
                transform: translateX(-20%);
              }
            }
            @media (max-width: 767px) {
              .sign-in-container { display: ${!isSignUp ? 'flex' : 'none'} !important; position: static !important; width: 100% !important; }
              .sign-up-container { display: ${isSignUp ? 'flex' : 'none'} !important; position: static !important; width: 100% !important; }
            }
          `}</style>
        </div>
      </div>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="glass-strong">
          <DialogHeader>
            <DialogTitle className="text-2xl">Registration Successful!</DialogTitle>
            <DialogDescription className="space-y-4 pt-4">
              <p>Thank you for registering with Justice Markets Kenya!</p>
              <p className="text-sm text-muted-foreground">
                A verification email has been sent to {regEmail}. Please verify your email before logging in.
              </p>
              <div className="flex gap-4 pt-4">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => window.open("https://gmail.com", "_blank")}
                >
                  <Mail className="h-4 w-4" />
                  Open Gmail
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => {
                    setShowSuccessDialog(false);
                    setIsSignUp(false);
                  }}
                >
                  Go to Login
                </Button>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {/* Suspended User Modal */}
      <SuspendedUserModal 
        isOpen={showSuspendedModal}
        reason={suspensionReason}
        suspendedUntil={suspendedUntil}
        onSuccess={() => {
          setShowSuspendedModal(false);
          setSuspensionReason("");
          setSuspendedUntil(undefined);
          sonnerToast.success("Account reactivated successfully! Please login again.");
        }}
      />

      {/* 2FA Verification Dialog */}
      <TwoFactorDialog
        open={show2FADialog}
        onClose={async () => {
          await supabase.auth.signOut();
          setShow2FADialog(false);
          setPendingUserId(null);
          setPendingUserEmail("");
          toast({
            title: "Login Cancelled",
            description: "You must complete 2FA verification to login.",
            variant: "destructive",
          });
        }}
        userId={pendingUserId || ""}
        email={pendingUserEmail}
        availableMethods={available2FAMethods}
        preferredMethod={preferred2FAMethod}
        onSuccess={async () => {
          if (pendingUserId) {
            setShow2FADialog(false);
            await completeLogin(pendingUserId, undefined, pendingUserEmail);
          }
        }}
      />

    </>
  );
};

export default Auth;
