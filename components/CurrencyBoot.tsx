"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { currencyFromLanguage, currencyFromTimeZone, isCurrency } from "@/lib/currency";

export function CurrencyBoot({
  current,
  explicit,
  placed,
}: {
  current: string;
  explicit: boolean;
  placed: boolean;
}) {
  const router = useRouter();

  useEffect(() => {
    if (explicit || placed) return;
    const hasChoice = document.cookie.split(";").some((part) => part.trim().startsWith("wtw_ccy="));
    if (hasChoice) return;
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const detected = currencyFromTimeZone(zone) ?? currencyFromLanguage(navigator.language) ?? current;
    if (!isCurrency(detected)) return;
    document.cookie = `wtw_ccy=${detected}; path=/; max-age=${60 * 60 * 24 * 400}; samesite=lax`;
    if (detected !== current) router.refresh();
  }, [current, explicit, placed, router]);

  return null;
}
