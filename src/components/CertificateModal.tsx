import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface CertificateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CertificateModal = ({ open, onOpenChange }: CertificateModalProps) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      onOpenChange(false);
      navigate("/404");
    }
  }, [open, onOpenChange, navigate]);

  return null;
};

export default CertificateModal;
