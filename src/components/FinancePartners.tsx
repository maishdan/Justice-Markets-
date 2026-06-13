import React, { useState, useEffect } from 'react';
import kcb from "@/assets/banks/kcb.jpg";
import equity from "@/assets/banks/equity.png";
import stanbic from "@/assets/banks/stanbik.png";
import im from "@/assets/banks/im.png";
import absa from "@/assets/banks/absa.png";
import ncba from "@/assets/banks/ncba.png";
import standard from "@/assets/banks/standard.png";
import coop from "@/assets/banks/cooperative.jfif";

const partners = [
  { name: "KCB Bank", logo: kcb },
  { name: "Equity Bank", logo: equity },
  { name: "Stanbic Bank", logo: stanbic },
  { name: "I&M Bank", logo: im },
  { name: "Absa Bank", logo: absa },
  { name: "NCBA Bank", logo: ncba },
  { name: "Standard Chartered", logo: standard },
  { name: "Co-operative Bank", logo: coop }
];

const FinancePartners = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % partners.length);
    }, 30000); // 30 seconds between moves
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="py-12 border-y border-border bg-white dark:bg-zinc-900/50">
      <div className="container mx-auto px-4 mb-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-center text-muted-foreground">
          Strategic Asset Finance Partners
        </p>
      </div>

      <div className="relative h-32 max-w-4xl mx-auto px-4 flex items-center justify-center overflow-hidden">
        {partners.map((partner, index) => (
          <div
            key={partner.name}
            className={`absolute transition-all duration-1000 ease-in-out flex flex-col items-center ${
              index === currentIndex
                ? "opacity-100 translate-x-0 scale-100 z-10"
                : index < currentIndex
                ? "opacity-0 -translate-x-full scale-90 z-0"
                : "opacity-0 translate-x-full scale-90 z-0"
            }`}
          >
            <img
              src={partner.logo}
              alt={partner.name}
              className="h-16 md:h-20 w-auto object-contain drop-shadow-sm"
              title={partner.name}
            />
            <p className="mt-4 text-xs font-bold text-red-600 uppercase tracking-[0.2em]">
              {partner.name}
            </p>
          </div>
        ))}
      </div>

      {/* Pagination Dots */}
      <div className="flex justify-center gap-3 mt-8">
        {partners.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-1 rounded-full transition-all duration-500 ${
              index === currentIndex ? "w-10 bg-red-600" : "w-3 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300"
            }`}
            aria-label={`Go to partner ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default FinancePartners;
