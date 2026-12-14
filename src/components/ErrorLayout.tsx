import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";

interface ErrorLayoutProps {
  code: string;
  title: string;
  description: string;
  color: string;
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

const colorMap: Record<string, { text: string; border: string; bg: string; btn: string }> = {
  blue: { text: "text-emerald-700", border: "border-emerald-300", bg: "bg-emerald-50", btn: "bg-emerald-600 hover:bg-emerald-700 text-white" },
  red: { text: "text-emerald-700", border: "border-emerald-300", bg: "bg-emerald-50", btn: "bg-emerald-600 hover:bg-emerald-700 text-white" },
  yellow: { text: "text-emerald-700", border: "border-emerald-300", bg: "bg-emerald-50", btn: "bg-emerald-600 hover:bg-emerald-700 text-white" },
  purple: { text: "text-emerald-700", border: "border-emerald-300", bg: "bg-emerald-50", btn: "bg-emerald-600 hover:bg-emerald-700 text-white" },
  orange: { text: "text-emerald-700", border: "border-emerald-300", bg: "bg-emerald-50", btn: "bg-emerald-600 hover:bg-emerald-700 text-white" },
  teal: { text: "text-emerald-700", border: "border-emerald-300", bg: "bg-emerald-50", btn: "bg-emerald-600 hover:bg-emerald-700 text-white" },
  green: { text: "text-emerald-700", border: "border-emerald-300", bg: "bg-emerald-50", btn: "bg-emerald-600 hover:bg-emerald-700 text-white" }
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
    <div className="min-h-[85vh] flex flex-col items-center justify-center bg-white text-zinc-950 p-6 font-sans">

      <div className="relative z-10 w-full max-w-2xl bg-white border-2 border-emerald-300 rounded-[32px] p-8 md:p-16 shadow-2xl flex flex-col items-center text-center">

        <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-black uppercase tracking-widest px-4 py-1 mb-4">
          Justice Markets Kenya
        </Badge>

        {/* Error Code */}
        <h1 className={`text-7xl md:text-9xl font-black mb-2 text-emerald-700 tracking-tight`}>
          {code}
        </h1>

        {/* Title */}
        <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight mb-3 text-zinc-900">
          {title}
        </h2>

        {/* Description */}
        <p className="text-zinc-600 text-sm md:text-base max-w-md mb-10 font-medium leading-relaxed">
          {description}
        </p>

        {/* Illustration / Icon */}
        <div className="relative mb-12 w-full flex justify-center">
          <div className={`w-48 h-48 md:w-60 md:h-60 rounded-full bg-emerald-50 border-2 border-emerald-300 flex items-center justify-center shadow-inner relative`}>
            <div className="relative z-15 animate-float drop-shadow-md">
              {image ? (
                <img src={image} alt="Illustration" className="w-40 md:w-52 h-auto object-contain rounded-2xl" />
              ) : (
                <div className={`text-emerald-700 transform scale-3 md:scale-[3.5]`}>
                  {icon}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md">
          {primaryAction && (
            primaryAction.href ? (
              <Button asChild size="lg" className={`${styles.btn} h-14 px-8 rounded-xl font-bold uppercase tracking-wider text-xs flex items-center gap-2 shadow-md`}>
                <Link to={primaryAction.href}>
                  {primaryAction.icon} {primaryAction.label}
                </Link>
              </Button>
            ) : (
              <Button onClick={primaryAction.onClick} size="lg" className={`${styles.btn} h-14 px-8 rounded-xl font-bold uppercase tracking-wider text-xs flex items-center gap-2 shadow-md`}>
                {primaryAction.icon} {primaryAction.label}
              </Button>
            )
          )}

          {secondaryAction && (
            <Button asChild variant="outline" size="lg" className="h-14 px-8 border-2 border-emerald-300 bg-emerald-50/50 hover:bg-emerald-100 text-emerald-800 rounded-xl font-bold uppercase tracking-wider text-xs flex items-center gap-2">
              <Link to={secondaryAction.href}>
                {secondaryAction.icon} {secondaryAction.label}
              </Link>
            </Button>
          )}
        </div>
      </div>

      {showStatusFooter && (
        <div className="mt-8 relative z-10 w-full max-w-2xl px-4">
          <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-5 h-5 bg-emerald-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
              ✓
            </div>
            <p className="text-zinc-700 text-xs font-semibold">
              All systems monitored. Return to our marketplace to continue browsing.
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default ErrorLayout;
