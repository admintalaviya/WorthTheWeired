import { cookies, headers } from "next/headers";
import { currencyFromAcceptLanguage, currencyFromGeoHeaders, isCurrency, type CurrencyCode } from "./currency";

export async function sessionId(): Promise<string> {
  const jar = await cookies();
  return jar.get("wtw_sid")?.value ?? "anonymous";
}

export async function currencyChoice(): Promise<{ code: CurrencyCode; explicit: boolean; placed: boolean }> {
  const jar = await cookies();
  const chosen = jar.get("wtw_ccy")?.value;
  if (chosen && isCurrency(chosen)) return { code: chosen, explicit: true, placed: true };
  const headerList = await headers();
  const fromCountry = currencyFromGeoHeaders((name) => headerList.get(name));
  if (fromCountry) return { code: fromCountry, explicit: false, placed: true };
  return {
    code: currencyFromAcceptLanguage(headerList.get("accept-language")),
    explicit: false,
    placed: false,
  };
}

export async function currentCurrency(): Promise<CurrencyCode> {
  return (await currencyChoice()).code;
}
