import { Home, RefreshCcw, Wrench } from "lucide-react";
import ErrorLayout from "@/components/ErrorLayout";

const ServiceUnavailable = () => {
  return (
    <ErrorLayout
      code="503"
      title="Service Unavailable"
      description="Our service is temporarily unavailable. Please try again later."
      color="yellow"
      icon={<Wrench className="w-16 h-16" />}
      primaryAction={{
        label: "Try Again",
        icon: <RefreshCcw className="w-6 h-6" />,
        onClick: () => window.location.reload()
      }}
      secondaryAction={{
        label: "Go to Homepage",
        icon: <Home className="w-6 h-6" />,
        href: "/"
      }}
    />
  );
};

export default ServiceUnavailable;
