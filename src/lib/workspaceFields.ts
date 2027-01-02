import type { WorkspaceDetails } from "@/types/hr";

export type WorkspaceFieldKey = keyof WorkspaceDetails | "companyName" | "themePreference";

const REGION_CODES = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" ");
const LANGUAGE_CODES = "ar bg bn ca cs da de el en es et fa fi fr gu he hi hr hu id it ja kn ko lt lv ml mr ms nl no pa pl pt ro ru sk sl sr sv sw ta te th tr uk ur vi zh".split(" ");

function names(type: "region" | "language", codes: string[]) {
  const formatter = new Intl.DisplayNames(["en"], { type });
  return codes.map((code) => formatter.of(code) || code).sort((a, b) => a.localeCompare(b, "en"));
}

function supported(type: "timeZone" | "currency", fallback: string[]) {
  return typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf(type) : fallback;
}

function currencyLabel(code: string) {
  const parts = new Intl.NumberFormat("en", { style: "currency", currency: code, currencyDisplay: "narrowSymbol" }).formatToParts(1);
  return `${code} (${parts.find((part) => part.type === "currency")?.value || code})`;
}

const optionCache = new Map<WorkspaceFieldKey, string[] | undefined>();

export function workspaceOptions(key: WorkspaceFieldKey): string[] | undefined {
  if (!optionCache.has(key)) optionCache.set(key, buildOptions(key));
  return optionCache.get(key);
}

function buildOptions(key: WorkspaceFieldKey): string[] | undefined {
  switch (key) {
    case "country": return names("region", REGION_CODES);
    case "workspaceLanguage": return names("language", LANGUAGE_CODES);
    case "timezone": return ["UTC", ...supported("timeZone", ["America/Los_Angeles", "America/New_York", "Europe/London", "Asia/Kolkata"]).filter((zone) => zone !== "UTC")];
    case "currency": return supported("currency", ["USD", "EUR", "GBP", "INR"]).map(currencyLabel);
    case "dateFormat": return ["Browser default", "MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD", "DD-MM-YYYY"];
    default: return undefined;
  }
}

const person = /^[\p{L}\p{M}][\p{L}\p{M} .'’\-]*$/u;
const title = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} .,&'’()/\-]*$/u;
const code = /^[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)*$/;

export function validateWorkspaceField(key: WorkspaceFieldKey, raw: string): string | undefined {
  const value = raw.trim();
  if (!value) return key === "companyName" ? "Enter a company name." : undefined;
  const options = workspaceOptions(key);
  if (options) {
    if (options.includes(value)) return;
    // Some browsers use equivalent IANA timezone aliases.
    if (key === "timezone") {
      try { new Intl.DateTimeFormat("en", { timeZone: value }); return; } catch { /* invalid timezone */ }
    }
    return "Choose a value from the list.";
  }
  switch (key) {
    case "companyEmail":
      return /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value) ? undefined : "Enter a valid email address.";
    case "companyPhone":
      return /^\d{10}$/.test(value) ? undefined : "Enter exactly 10 digits, without spaces or symbols.";
    case "branchContact": {
      const digits = value.replace(/\D/g, "");
      return /^\+?[\d\s().-]+$/.test(value) && digits.length >= 7 && digits.length <= 15
        ? undefined : "Enter a phone number with 7–15 digits, using only phone punctuation.";
    }
    case "companyWebsite":
      return /^(?:https?:\/\/)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?::\d+)?(?:[/?#][^\s]*)?$/i.test(value)
        ? undefined : "Enter a website such as www.horizontech.io.";
    case "departmentCode": case "branchCode": case "workspaceId":
      return value.length <= 32 && code.test(value) ? undefined : "Use up to 32 letters or digits, with optional hyphens or underscores.";
    case "departmentHead": case "branchManager": case "workspaceOwner":
      return value.length <= 100 && person.test(value) ? undefined : "Enter a name using letters, spaces, apostrophes or hyphens.";
    case "departmentName": case "designation": case "branchName":
      return value.length <= 120 && /^[a-zA-Z\s]+$/.test(value)
        ? undefined
        : "Enter letters and spaces only.";
    case "companyName": case "workspaceName": case "portalName":
      return value.length <= 120 && title.test(value) ? undefined : "Enter a name using letters, numbers, spaces and common name punctuation.";
    case "branchLocation":
      return value.length <= 250 && /^[a-zA-Z\s,]+$/.test(value) && /[a-zA-Z]/.test(value)
        ? undefined
        : "Enter a location using letters, spaces, and commas only.";
    case "region":
      return value.length <= 120 && /^[a-zA-Z\s,.-]+$/.test(value) && /[a-zA-Z]/.test(value)
        ? undefined
        : "Enter a valid state or region name using letters and spaces only.";
    case "companyAddress":
      return value.length <= 250 && /^[\p{L}\p{M}\p{N} .,'’#&()/\-]+$/u.test(value) && /[\p{L}\p{N}]/u.test(value)
        ? undefined : "Enter a location or address using letters, numbers and common address punctuation.";
    case "brandColor":
      return /^#[0-9a-f]{6}$/i.test(value) ? undefined : "Choose a valid color.";
    default: return;
  }
}
