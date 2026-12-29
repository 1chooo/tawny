"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { BentoLabel } from "@/components/art/bento/bento-label";
import { bentoCellHover } from "@/lib/art/bento-cell";
import { getWeather, type WeatherSnapshot } from "@/lib/art/weather";

export function WeatherTile() {
  const t = useTranslations("home");
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);

  useEffect(() => {
    let cancelled = false;
    getWeather().then((snapshot) => {
      if (!cancelled) setWeather(snapshot);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      className={`col-span-2 flex flex-1 flex-col items-center justify-center bg-art-bento-bg p-3 text-center ${bentoCellHover}`}
    >
      <BentoLabel>{t("weatherLabel")}</BentoLabel>
      <p className="font-(family-name:--font-serif-display) text-base font-bold md:text-lg">
        {weather
          ? t("weatherLine", {
              temp: weather.temperature,
              condition: t(`weatherConditions.${weather.condition}`),
            })
          : t("weatherUnavailable")}
      </p>
    </div>
  );
}
