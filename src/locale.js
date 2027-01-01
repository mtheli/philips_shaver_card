// Numbers and times the way the Home Assistant profile asks for them. Both
// are settings of their own there, not properties of the language.

function language(hass) {
  return hass?.locale?.language || hass?.language || "en";
}

// Same mapping as the Home Assistant frontend (numberFormatToLocale).
function numberLocale(hass) {
  switch (hass?.locale?.number_format) {
    case "comma_decimal": return ["en-US", "en"];
    case "decimal_comma": return ["de", "es", "it"];
    case "space_comma": return ["fr", "sv", "cs"];
    case "quote_decimal": return ["de-CH"];
    case "none": return "en-US";
    case "system": return undefined;
    default: return language(hass);
  }
}

/** A number with at most `digits` decimals, in the profile's number format. */
export function formatNumber(hass, value, digits = 0) {
  return new Intl.NumberFormat(numberLocale(hass), {
    maximumFractionDigits: digits,
    useGrouping: hass?.locale?.number_format !== "none",
  }).format(value);
}

/** A date, or parts of one, in the profile's language. */
export function formatDate(hass, iso, options) {
  return new Intl.DateTimeFormat(language(hass), options).format(new Date(iso));
}

// "12" and "24" are explicit choices; "language" and "system" ask the
// language or the browser which clock it uses.
function useAmPm(hass) {
  const format = hass?.locale?.time_format ?? "language";
  if (format === "12") return true;
  if (format === "24") return false;
  const locale = format === "system" ? undefined : language(hass);
  const cycle = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle;
  return cycle === "h11" || cycle === "h12";
}

/** A time of day, on the profile's clock. */
export function formatClock(hass, iso) {
  const ampm = useAmPm(hass);
  return formatDate(hass, iso, {
    hour: ampm ? "numeric" : "2-digit", minute: "2-digit", hourCycle: ampm ? "h12" : "h23",
  });
}
