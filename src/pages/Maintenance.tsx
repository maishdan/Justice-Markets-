import { BarChart3, Construction } from "lucide-react";
import ErrorLayout from "@/components/ErrorLayout";

const Maintenance = () => {
  return (
    <ErrorLayout
      code="503"
      title="Maintenance Mode"
      description="We are currently performing scheduled maintenance. We'll be back online shortly."
      color="green"
      icon={<Construction className="w-16 h-16" />}
      primaryAction={{
        label: "Check Status",
        icon: <BarChart3 className="w-6 h-6" />,
        onClick: () => window.location.reload()
      }}
      showStatusFooter={true}
    />
  );
};

export default Maintenance;
