import { Home, RefreshCcw } from "lucide-react";
import ErrorLayout from "@/components/ErrorLayout";

const ServerError = () => {
  return (
    <ErrorLayout
      code="500"
      title="Internal Server Error"
      description="Something went wrong on our end. Our team has been notified and is working on it."
      color="red"
      image="https://images.unsplash.com/photo-1621932953912-0b6d8bb2c54e?auto=format&fit=crop&q=80&w=800" // Red light sports car
      primaryAction={{
        label: "Try Again",
        icon: <RefreshCcw className="w-5 h-5" />,
        onClick: () => window.location.reload()
      }}
      secondaryAction={{
        label: "Go to Homepage",
        icon: <Home className="w-5 h-5" />,
        href: "/"
      }}
    />
  );
};

export default ServerError;
