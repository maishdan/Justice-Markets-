import { Home, ShieldAlert } from "lucide-react";
import ErrorLayout from "@/components/ErrorLayout";

const Forbidden = () => {
  return (
    <ErrorLayout
      code="403"
      title="Access Denied"
      description="You don't have permission to access this page."
      color="orange"
      icon={<ShieldAlert className="w-16 h-16" />}
      primaryAction={{
        label: "Go to Homepage",
        icon: <Home className="w-6 h-6" />,
        href: "/"
      }}
    />
  );
};

export default Forbidden;
