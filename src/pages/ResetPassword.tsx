import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Mail, CheckCircle, Loader2 } from "lucide-react";
import { authSupabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const PRODUCTION_URL = "https://www.justiceultimateautomobiles.com";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [isResetMode, setIsResetMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // Password strength checker
  const checkPasswordStrength = (pwd: string) => {
    const hasLength = pwd.length >= 8;
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const hasNumber = /\d/.test(pwd);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
    
    const strength = [hasLength, hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;
    
    return {
      isStrong: strength >= 3,
      strength,
      requirements: {
        length: hasLength,
        upper: hasUpper,
        lower: hasLower,
        number: hasNumber,
        special: hasSpecial
      }
    };
  };

  const passwordStrength = checkPasswordStrength(newPassword);

  useEffect(() => {
    let isMounted = true;
    
    const { data: { subscription } } = authSupabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      
      if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && window.location.href.includes('reset-password'))) {
        setIsResetMode(true);
        setIsLoading(false);
      }
    });

    const checkRecoveryTokens = async () => {
      const hash = window.location.hash;
      const searchParams = new URLSearchParams(window.location.search);

      if (hash.includes("type=recovery") || searchParams.get("type") === "recovery") {
        if (isMounted) {
          setIsResetMode(true);
          setIsLoading(false);
        }
        return;
      }

      const { data: { session } } = await authSupabase.auth.getSession();
      
      if (session && isMounted) {
        setIsResetMode(true);
        setIsLoading(false);
        return;
      }
      
      if (isMounted) {
        setIsLoading(false);
      }
    };

    const timeoutId = setTimeout(() => {
      checkRecoveryTokens();
    }, 100);

    return () => {
      isMounted = false;
      subscription.unsubscribe();
      clearTimeout(timeoutId);
    };
  }, []);

  const sendResetEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const redirectUrl = window.location.hostname === "localhost"
        ? `${window.location.origin}/reset-password`
        : `${PRODUCTION_URL}/reset-password`;

      const { error } = await authSupabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl
      });

      if (error) throw error;

      setEmailSent(true);
      toast({
        title: "Password Reset Email Sent",
        description: "If an account exists with this email, you will receive a reset link shortly.",
      });
    } catch (error: any) {
      console.error("Error sending reset email:", error);
      toast({
        title: "Error",
        description: error.message || "Unable to send reset email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match.",
        variant: "destructive",
      });
      return;
    }

    if (!passwordStrength.isStrong) {
      toast({
        title: "Weak Password",
        description: "Please use a password with at least 8 characters, including numbers or special characters.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await authSupabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      await authSupabase.auth.signOut();

      setResetSuccess(true);
      toast({
        title: "Password Reset Successful! 🎉",
        description: "Your password has been updated. You can now sign in with your new password.",
      });

      setTimeout(() => {
        navigate("/auth");
      }, 2000);
    } catch (error: any) {
      toast({
        title: "Error Resetting Password",
        description: error.message || "Failed to update password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white text-zinc-950 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
          <p className="text-xs font-bold text-zinc-600">Loading Password Security Portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-cover bg-center relative"
      style={{ backgroundImage: `url('/Back 1.png')` }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" />

      <div className="relative z-10 w-full max-w-md bg-white border-2 border-emerald-400 rounded-3xl p-8 shadow-2xl space-y-6">
        <Link to="/auth" className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800">
          <ArrowLeft className="w-4 h-4" /> Back to Sign In
        </Link>

        {resetSuccess ? (
          <div className="text-center space-y-4 py-4">
            <CheckCircle className="w-16 h-16 text-emerald-600 mx-auto" />
            <h2 className="text-2xl font-black uppercase text-zinc-900">Password Updated!</h2>
            <p className="text-xs text-zinc-600">Redirecting to sign in page...</p>
          </div>
        ) : isResetMode ? (
          <form onSubmit={handlePasswordReset} className="space-y-4 text-center">
            <h2 className="text-2xl font-black uppercase text-emerald-700">Set New Password</h2>
            <p className="text-xs text-zinc-600">Enter a strong new password for your Justice Markets account.</p>

            <div className="relative">
              <Input
                type={showNewPassword ? "text" : "password"}
                placeholder="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-12 bg-white border-2 border-emerald-300 font-bold text-zinc-950 text-sm rounded-xl px-4 pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-800"
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="relative">
              <Input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-12 bg-white border-2 border-emerald-300 font-bold text-zinc-950 text-sm rounded-xl px-4 pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-800"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-6 rounded-xl uppercase tracking-wider"
            >
              Update Password
            </Button>
          </form>
        ) : emailSent ? (
          <div className="text-center space-y-4 py-4">
            <Mail className="w-16 h-16 text-emerald-600 mx-auto" />
            <h2 className="text-2xl font-black uppercase text-zinc-900">Check Your Email</h2>
            <p className="text-xs text-zinc-600">We have sent a password reset link to <strong>{email}</strong>.</p>
            <Button onClick={() => setEmailSent(false)} variant="outline" className="border-emerald-300 text-emerald-800">
              Resend Email
            </Button>
          </div>
        ) : (
          <form onSubmit={sendResetEmail} className="space-y-4 text-center">
            <h2 className="text-2xl font-black uppercase text-emerald-700">Forgot Password</h2>
            <p className="text-xs text-zinc-600">Enter your email address and we'll send you a link to reset your password.</p>

            <Input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 bg-white border-2 border-emerald-300 font-bold text-zinc-950 text-sm rounded-xl px-4"
              required
            />

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-6 rounded-xl uppercase tracking-wider"
            >
              Send Reset Link
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
