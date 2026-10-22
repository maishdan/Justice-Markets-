import React, { useEffect } from "react";

interface EmergencyLockdown404Props {
  onUnlock?: () => void;
}

export const EmergencyLockdown404: React.FC<EmergencyLockdown404Props> = ({ onUnlock }) => {
  useEffect(() => {
    // Expose console helper for emergency restore if authorized owner needs to regain access
    (window as any).restoreSystemAccess = () => {
      localStorage.setItem("EMERGENCY_LOCKDOWN", "false");
      if (onUnlock) onUnlock();
      window.location.href = "/";
    };

    // Listen for URL secret override e.g. ?override_lockdown=true
    const params = new URLSearchParams(window.location.search);
    if (params.get("override_lockdown") === "true") {
      localStorage.setItem("EMERGENCY_LOCKDOWN", "false");
      if (onUnlock) onUnlock();
      window.location.href = "/";
    }
  }, [onUnlock]);

  return (
    <div className="fixed inset-0 z-[999999] bg-white dark:bg-zinc-950 flex flex-col items-center justify-center p-6 text-center font-sans select-none overflow-hidden">
      <div className="flex flex-col items-center justify-center max-w-lg mx-auto">
        {/* Sad Face Icon Circle */}
        <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full border-4 border-zinc-400 dark:border-zinc-500 flex items-center justify-center mb-8">
          <svg
            className="w-20 h-20 sm:w-24 sm:h-24 text-zinc-500 dark:text-zinc-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="9" cy="9.5" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="15" cy="9.5" r="1.3" fill="currentColor" stroke="none" />
            <path d="M16 16.5c-1.2-1.8-3-2.5-4-2.5s-2.8.7-4 2.5" strokeWidth="2" />
          </svg>
        </div>

        {/* 404 Code */}
        <h1 className="text-6xl sm:text-7xl font-light tracking-tight text-zinc-600 dark:text-zinc-300 mb-2">
          404
        </h1>

        {/* Title */}
        <h2 className="text-2xl sm:text-3xl font-normal text-zinc-500 dark:text-zinc-400 mb-8">
          Page not found
        </h2>

        {/* Subtitle / Error detail */}
        <p className="text-sm sm:text-base text-zinc-400 dark:text-zinc-500 leading-relaxed max-w-sm">
          The Page you are looking for doesn't exist or an other error occurred.
        </p>
      </div>
    </div>
  );
};

export default EmergencyLockdown404;
