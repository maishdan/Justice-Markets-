import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface ErrorLayoutProps {
  code: string;
  title: string;
  description: string;
  color: string; // e.g., "blue", "red", "yellow", "purple", "orange", "teal", "green"
  image?: string;
  icon?: ReactNode;
  primaryAction?: {
    label: string;
    icon?: ReactNode;
    onClick?: () => void;
    href?: string;
  };
  secondaryAction?: {
    label: string;
    icon?: ReactNode;
    href: string;
  };
  showStatusFooter?: boolean;
}

const colorMap: Record<string, { text: string; glow: string; border: string; bg: string; btn: string }> = {
  blue: {
    text: "text-[#3b82f6]",
    glow: "shadow-[0_0_80px_rgba(59,130,246,0.6)]",
    border: "border-[#3b82f6]",
    bg: "bg-[#3b82f6]/20",
    btn: "bg-[#1d4ed8] hover:bg-[#1e40af] text-white"
  },
  red: {
    text: "text-[#ef4444]",
    glow: "shadow-[0_0_80px_rgba(239,68,68,0.6)]",
    border: "border-[#ef4444]",
    bg: "bg-[#ef4444]/20",
    btn: "bg-[#b91c1c] hover:bg-[#991b1b] text-white"
  },
  yellow: {
    text: "text-[#eab308]",
    glow: "shadow-[0_0_80px_rgba(234,179,8,0.6)]",
    border: "border-[#eab308]",
    bg: "bg-[#eab308]/20",
    btn: "bg-[#a16207] hover:bg-[#854d0e] text-white"
  },
  purple: {
    text: "text-[#a855f7]",
    glow: "shadow-[0_0_80px_rgba(168,85,247,0.6)]",
    border: "border-[#a855f7]",
    bg: "bg-[#a855f7]/20",
    btn: "bg-[#7e22ce] hover:bg-[#6b21a8] text-white"
  },
  orange: {
    text: "text-[#f97316]",
    glow: "shadow-[0_0_80px_rgba(249,115,22,0.6)]",
    border: "border-[#f97316]",
    bg: "bg-[#f97316]/20",
    btn: "bg-[#c2410c] hover:bg-[#9a3412] text-white"
  },
  teal: {
    text: "text-[#14b8a6]",
    glow: "shadow-[0_0_80px_rgba(20,184,166,0.6)]",
    border: "border-[#14b8a6]",
    bg: "bg-[#14b8a6]/20",
    btn: "bg-[#0f766e] hover:bg-[#115e59] text-white"
  },
  green: {
    text: "text-[#22c55e]",
    glow: "shadow-[0_0_80px_rgba(34,197,94,0.6)]",
    border: "border-[#22c55e]",
    bg: "bg-[#22c55e]/20",
    btn: "bg-[#15803d] hover:bg-[#166534] text-white"
  }
};

const ErrorLayout = ({
  code,
  title,
  description,
  color,
  image,
  icon,
  primaryAction,
  secondaryAction,
  showStatusFooter
}: ErrorLayoutProps) => {
  const styles = colorMap[color] || colorMap.blue;

  return (
    <div className="min-h-[90vh] flex flex-col items-center justify-center bg-[#020617] text-white p-4 font-sans overflow-hidden">

      <div className="relative z-10 w-full max-w-2xl bg-[#0a0f1e]/90 border border-white/10 rounded-[40px] p-12 md:p-20 shadow-2xl backdrop-blur-2xl flex flex-col items-center text-center">

        {/* Error Code */}
        <h1 className={`text-[120px] md:text-[160px] leading-none font-black mb-4 ${styles.text} filter drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]`}>
          {code}
        </h1>

        {/* Title */}
        <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-[0.1em] mb-4 text-white">
          {title}
        </h2>

        {/* Description */}
        <p className="text-zinc-300 text-lg md:text-xl max-w-md mb-16 font-medium">
          {description}
        </p>

        {/* Platform Illustration */}
        <div className="relative mb-20 w-full flex justify-center scale-110">
          <div className={`w-64 h-64 md:w-80 md:h-80 rounded-full border-[3px] ${styles.border} flex items-center justify-center relative`}>
            <div className={`absolute inset-[-40px] rounded-full ${styles.glow} opacity-40`} />
            <div className={`absolute inset-0 rounded-full border-[1px] border-white/20`} />

            {/* Main Content */}
            <div className="relative z-10 animate-float drop-shadow-[0_0_50px_rgba(0,0,0,0.8)]">
              {image ? (
                <img src={image} alt="Illustration" className="w-56 md:w-80 h-auto" />
              ) : (
                <div className={`${styles.text} transform scale-[4] md:scale-[5]`}>
                  {icon}
                </div>
              )}
            </div>

            {/* Glowing Base Rings */}
            <div className={`absolute -bottom-4 w-[110%] h-10 rounded-[100%] border-[4px] ${styles.border} blur-sm opacity-60`} />
            <div className={`absolute -bottom-8 w-[130%] h-14 rounded-[100%] border-[2px] ${styles.border} blur-md opacity-30`} />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center w-full max-w-md">
          {primaryAction && (
            primaryAction.href ? (
              <Button asChild size="lg" className={`${styles.btn} h-16 px-10 rounded-2xl font-bold uppercase tracking-wider text-base flex items-center gap-3 shadow-2xl`}>
                <Link to={primaryAction.href}>
                  {primaryAction.icon} {primaryAction.label}
                </Link>
              </Button>
            ) : (
              <Button onClick={primaryAction.onClick} size="lg" className={`${styles.btn} h-16 px-10 rounded-2xl font-bold uppercase tracking-wider text-base flex items-center gap-3 shadow-2xl`}>
                {primaryAction.icon} {primaryAction.label}
              </Button>
            )
          )}

          {secondaryAction && (
            <Button asChild variant="outline" size="lg" className="h-16 px-10 border-white/20 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold uppercase tracking-wider text-base flex items-center gap-3 backdrop-blur-xl">
              <Link to={secondaryAction.href}>
                {secondaryAction.icon} {secondaryAction.label}
              </Link>
            </Button>
          )}
        </div>
      </div>

      {showStatusFooter && (
        <div className="mt-10 relative z-10 w-full max-w-2xl px-4">
          <div className="bg-[#0a0f1e]/80 border border-[#22c55e]/20 rounded-2xl p-5 flex items-center gap-4 backdrop-blur-xl">
            <div className="w-6 h-6 bg-[#22c55e] rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.6)]">
              <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#020617] fill-current" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.285 2l-11.285 11.567-5.286-5.011-3.714 3.716 9 8.728 15-15.285z" />
              </svg>
            </div>
            <p className="text-zinc-300 text-sm md:text-base font-semibold">
              All errors are logged and monitored. If the problem persists, please contact our support team.
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-30px); }
        }
        .animate-float {
          animation: float 5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default ErrorLayout;
