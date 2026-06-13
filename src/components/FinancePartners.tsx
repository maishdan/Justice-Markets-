import React from 'react';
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
  return (
    <div className="py-12 border-y border-border bg-white dark:bg-zinc-900/50 overflow-hidden">
      <div className="container mx-auto px-4 mb-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-center text-muted-foreground">
          Strategic Asset Finance Partners
        </p>
      </div>

      <div className="relative flex overflow-x-hidden group">
        <div className="flex animate-[marquee_180s_linear_infinite] hover:[animation-play-state:paused] gap-12 md:gap-20 items-center whitespace-nowrap px-4 py-2 opacity-50 grayscale hover:grayscale-0 transition-all duration-700 hover:opacity-100">
          {/* First group */}
          {partners.map((partner) => (
            <div key={partner.name} className="flex-shrink-0">
              <img
                src={partner.logo}
                alt={partner.name}
                className="h-10 md:h-14 w-auto object-contain"
                title={partner.name}
              />
            </div>
          ))}
          {/* Duplicated group for seamless scrolling */}
          {partners.map((partner) => (
            <div key={`${partner.name}-dup`} className="flex-shrink-0">
              <img
                src={partner.logo}
                alt={partner.name}
                className="h-10 md:h-14 w-auto object-contain"
                title={partner.name}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FinancePartners;
