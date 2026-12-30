// components/CardSection.tsx
'use client';

import { useLanguage } from "@/contexts/LanguageProvider";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const cards = [
  {
    titleKey: "card.card1_title",
    titleFallback: "Compassionate Care",
    descKey: "card.card1_desc",
    descFallback: "Providing personalized, empathetic healthcare services with a focus on patient well-being and comfort in Bahir Dar.",
  },
  {
    titleKey: "card.card2_title",
    titleFallback: "Expert Team",
    descKey: "card.card2_desc",
    descFallback: "250+ dedicated professionals delivering safe, efficient, and patient-centered services in Bahir Dar.",
  },
  {
    titleKey: "card.card3_title",
    titleFallback: "Comprehensive Services",
    descKey: "card.card3_desc",
    descFallback: "From preventive checkups to advanced treatments, we guide you through every step of your health journey in Bahir Dar.",
  },
  {
    titleKey: "card.card4_title",
    titleFallback: "24/7 Emergency Care",
    descKey: "card.card4_desc",
    descFallback: "Round-the-clock emergency services with rapid response teams for critical and urgent medical conditions in Bahir Dar.",
  },
  {
    titleKey: "card.card5_title",
    titleFallback: "Advanced Technology",
    descKey: "card.card5_desc",
    descFallback: "State-of-the-art medical equipment and cutting-edge technology for accurate diagnosis and effective treatment in Bahir Dar.",
  },
  {
    titleKey: "card.card6_title",
    titleFallback: "Patient-Centered Approach",
    descKey: "card.card6_desc",
    descFallback: "Personalized care plans tailored to individual needs, ensuring the best possible outcomes for every patient in Bahir Dar.",
  },
];

export function CardSection() {
  const { t } = useLanguage();

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#F6FAF8] via-[#EEF7F4] to-[#F1F7F4] dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
            {t("card.badge") || "Adinas General Hospital - Bahir Dar"}
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            <span className="text-[#102A26] dark:text-white">
              {t("card.title") || "Your trusted healthcare destination in"}
            </span>
            <br />
            <span className="bg-gradient-to-r from-[#0369A1] to-[#0F766E] bg-clip-text text-transparent">
              {t("card.title_highlight") || "Bahir Dar"}
            </span>
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-4 max-w-2xl mx-auto text-lg">
            {t("card.subtitle") || "In the heart of Bahir Dar, our dedicated team of 250+ professionals delivers safe, efficient, and patient-centered services for every member of your family."}
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card) => (
            <Card
              key={card.titleKey}
              className="group p-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl cursor-pointer"
            >
              <CardContent className="p-0">
                <h3 className="text-xl font-bold text-[#102A26] dark:text-white mb-2">
                  {t(card.titleKey) || card.titleFallback}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  {t(card.descKey) || card.descFallback}
                </p>
                <Link
                  href="#"
                  className="inline-flex items-center gap-1 mt-4 text-[#0369A1] dark:text-[#2DD4BF] font-semibold text-sm group-hover:gap-2 transition-all"
                >
                  {t("card.learn_more") || "Learn More"}
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Bottom Description */}
        <div className="text-center mt-12">
          <p className="text-sm font-medium text-[#102A26] dark:text-white mb-4">
            {t("card.location") || "Bahir Dar, Ethiopia"}
          </p>
          <p className="text-gray-600 dark:text-gray-400 max-w-3xl mx-auto text-base leading-relaxed">
            {t("card.bottom_text") || "From preventive checkups to advanced treatments, Adinas General Hospital - Bahir Dar is here to walk with you through every step of your health journey."}
          </p>

          <Button asChild size="lg" className="mt-6 rounded-full px-8 py-3.5 shadow-lg hover:scale-105">
            <Link href="/appointments/hospital">
              {t("card.book_appointment") || "Book an Appointment at Adinas Bahir Dar"}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
