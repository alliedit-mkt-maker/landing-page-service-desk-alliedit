import { z } from "zod";
import { formatBrPhone } from "./whatsapp-mask";

export const WHATSAPP_ERROR = "Informe um WhatsApp válido com DDD, por exemplo (11) 98765-4321.";

const BRAZIL_DDDS = new Set([
  "11", "12", "13", "14", "15", "16", "17", "18", "19",
  "21", "22", "24", "27", "28", "31", "32", "33", "34", "35", "37", "38",
  "41", "42", "43", "44", "45", "46", "47", "48", "49", "51", "53", "54", "55",
  "61", "62", "63", "64", "65", "66", "67", "68", "69", "71", "73", "74", "75", "77", "79",
  "81", "82", "83", "84", "85", "86", "87", "88", "89", "91", "92", "93", "94", "95", "96", "97", "98", "99",
]);

// Unlike the payload normalizer, validation never truncates excess digits.
function nationalDigits(value: string): string | null {
  const text = value.trim();
  if (!/^\+?[\d\s().-]*$/.test(text)) return null;
  let digits = text.replace(/\D/g, "");
  if (text.startsWith("+")) {
    if (!digits.startsWith("55")) return null;
    digits = digits.slice(2);
  } else if (digits.length > 11 && digits.startsWith("55")) digits = digits.slice(2);
  return digits;
}

export const whatsappSchema = z.string().refine((value) => {
  const digits = nationalDigits(value);
  if (!digits || !/^\d{2}9\d{8}$/.test(digits)) return false;
  if (!BRAZIL_DDDS.has(digits.slice(0, 2))) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;
  // Reject whole-number simple sequences, not real-looking subscriber numbers
  // such as the explicitly permitted 11987654321.
  return !["01234567890", "12345678901", "12345678912", "98765432109", "98765432198"].includes(digits);
}, WHATSAPP_ERROR);

export function isValidWhatsapp(value: string): boolean {
  return whatsappSchema.safeParse(value).success;
}

export function maskWhatsappInput(value: string): string {
  const digits = nationalDigits(value);
  // Leave malformed or overlong input visible so it cannot become valid by truncation.
  return digits !== null && digits.length <= 11 ? formatBrPhone(digits) : value;
}