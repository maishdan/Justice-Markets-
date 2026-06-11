import React from 'react';

const partners = [
  { name: "KCB Bank", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/8/8e/KCB_Group_logo.svg/1200px-KCB_Group_logo.svg.png" },
  { name: "Equity Bank", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Equity_Bank_Logo.svg/2560px-Equity_Bank_Logo.svg.png" },
  { name: "Stanbic Bank", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Stanbic_Bank_logo.svg/1200px-Stanbic_Bank_logo.svg.png" },
  { name: "I&M Bank", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/6/6c/I%26M_Bank_logo.svg/1200px-I%26M_Bank_logo.svg.png" },
  { name: "Absa Bank", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Absa_logo.svg/1200px-Absa_logo.svg.png" },
  { name: "NCBA Bank", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/4/4c/NCBA_Group_logo.svg/1200px-NCBA_Group_logo.svg.png" }
];

const FinancePartners = () => {
  return (
    <div className="py-12 border-y border-border bg-white dark:bg-zinc-900/50">
      <div className="container mx-auto px-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-center text-muted-foreground mb-8">
          Strategic Asset Finance Partners
        </p>
        <div className="flex flex-wrap items-center justify-center gap-12 md:gap-20 opacity-50 grayscale hover:grayscale-0 transition-all duration-700">
          {partners.map((partner) => (
            <img
              key={partner.name}
              src={partner.logo}
              alt={partner.name}
              className="h-8 md:h-12 w-auto object-contain"
              title={partner.name}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default FinancePartners;
