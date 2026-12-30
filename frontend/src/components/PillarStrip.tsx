"use client";

import { useLanguage } from "@/contexts/LanguageProvider";
import { Card, CardContent } from "@/components/ui/card";

const pillars = [
  {
    title: "Expert Doctors",
    description: "Specialist-led care across cardiology, orthopedics, pediatrics, and more.",
  },
  {
    title: "24/7 Service",
    description: "Emergency and inpatient teams are available around the clock.",
  },
  {
    title: "Modern Care",
    description: "Evidence-based treatment with modern diagnostics and safe protocols.",
  },
  {
    title: "Emergency Care",
    description: "Rapid triage and emergency response for critical and urgent cases.",
  },
];

export function PillarStrip() {
  const { t } = useLanguage();

  return (
    <section className="clinical-surface border-y border-border py-10 sm:py-14" aria-label="Care pillars">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {pillars.map((pillar) => {
          return (
            <Card
              key={pillar.title}
              className="group rounded-2xl border border-[#0e8ca8]/25 bg-white/90 p-5 shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0e8ca8] hover:shadow-lg hover:shadow-[#0e8ca8]/15"
            >
              <CardContent className="p-0">
                <div className="h-1 w-10 rounded-full bg-gradient-to-r from-[#22a7df] to-[#0750a4] transition-all duration-300 group-hover:w-full" />
                <h3 className="mt-3 text-base font-semibold text-foreground">
                  {t(`pillar.${pillar.title.toLowerCase().replace(/\s+/g, "_")}`) || pillar.title}
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {t(`pillar.${pillar.title.toLowerCase().replace(/\s+/g, "_")}_desc`) || pillar.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
