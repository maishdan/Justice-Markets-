const FloatingWhatsApp = () => {
  const phoneNumber = "254722827458";
  const message = "Hello! I'm interested in your vehicles.";
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-[100] transition-transform duration-300 hover:scale-110 active:scale-95"
      aria-label="Chat on WhatsApp"
    >
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
        alt="WhatsApp"
        className="w-14 h-14 md:w-16 md:h-16 drop-shadow-lg"
      />

      {/* Subtle pulse for visibility */}
      <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-20 animate-ping -z-10" />
    </a>
  );
};

export default FloatingWhatsApp;
