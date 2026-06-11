import { Home, ArrowLeft, FileCode } from "lucide-react";
import ErrorLayout from "@/components/ErrorLayout";
import { useNavigate } from "react-router-dom";

const BadRequest = () => {
  const navigate = useNavigate();

  return (
    <ErrorLayout
      code="400"
      title="Bad Request"
      description="The request could not be understood by the server due to invalid syntax."
      color="teal"
      icon={<FileCode className="w-16 h-16" />}
      primaryAction={{
        label: "Go Back",
        icon: <ArrowLeft className="w-6 h-6" />,
        onClick: () => navigate(-1)
      }}
      secondaryAction={{
        label: "Go to Homepage",
        icon: <Home className="w-6 h-6" />,
        href: "/"
      }}
    />
  );
};

export default BadRequest;
