// Money and date formatting for Bargain Friday. One job: turn numbers into readable text.

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function discountPct(deal) {
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function saved(deal) {
  return deal.was - deal.price;
}

export function checkedLabel(iso) {
  // "2026-11-27T06:45:00Z" -> "27 Nov 2026, 06:45 UTC"
  const d = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (x) => String(x).padStart(2, "0");
  return d.getUTCDate() + " " + months[d.getUTCMonth()] + " " + d.getUTCFullYear() + ", " + pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + " UTC";
}

export const VERDICT_LABEL = {
  newlow: "NEW LOW — really a deal",
  strong: "STRONG — really a deal",
  routine: "ROUTINE — check before buying",
};
