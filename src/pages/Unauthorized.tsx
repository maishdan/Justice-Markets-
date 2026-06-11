import { Home, LogIn, LockKeyhole } from "lucide-react";
import ErrorLayout from "@/components/ErrorLayout";

const Unauthorized = () => {
  return (
    <ErrorLayout
      code="401"
      title="Unauthorized"
      description="Please sign in to access this page."
      color="purple"
      icon={<LockKeyhole className="w-16 h-16" />}
      primaryAction={{
        label: "Sign In",
        icon: <LogIn className="w-6 h-6" />,
        href: "/auth"
      }}
      secondaryAction={{
        label: "Go to Homepage",
        icon: <Home className="w-6 h-6" />,
        href: "/"
      }}
    />
  );
};

export default Unauthorized;
