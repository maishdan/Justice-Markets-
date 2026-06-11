import { Home, Search } from "lucide-react";
import ErrorLayout from "@/components/ErrorLayout";

const NotFound = () => {
  return (
    <ErrorLayout
      code="404"
      title="Page Not Found"
      description="The page you're looking for doesn't exist or has been moved."
      color="blue"
      image="https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=800" // High-end supercar
      primaryAction={{
        label: "Go to Homepage",
        icon: <Home className="w-5 h-5" />,
        href: "/"
      }}
      secondaryAction={{
        label: "Browse Catalogue",
        icon: <Search className="w-5 h-5" />,
        href: "/catalogue"
      }}
    />
  );
};

export default NotFound;
