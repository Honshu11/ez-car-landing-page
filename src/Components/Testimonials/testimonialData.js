export function parseTestimonials(table) {
  if (!Array.isArray(table?.cols) || !Array.isArray(table?.rows)) return [];
  const names = table.cols.map((column) => String(column.label || "").trim().toLowerCase());
  let rows = table.rows;
  if (!names.includes("name") || !names.includes("review")) {
    const header = rows[0]?.c || [];
    names.splice(0, names.length, ...header.map((cell) => String(cell?.v ?? "").trim().toLowerCase()));
    rows = rows.slice(1);
  }
  const nameIndex = names.indexOf("name");
  const reviewIndex = names.indexOf("review");
  const starsIndex = names.includes("stars") ? names.indexOf("stars") : names.indexOf("rating");
  if (nameIndex < 0 || reviewIndex < 0) return [];
  return rows.flatMap((row) => {
    const Name = String(row?.c?.[nameIndex]?.v ?? "").trim();
    const Review = String(row?.c?.[reviewIndex]?.v ?? "").trim();
    if (!Name || !Review) return [];
    const rawStars = row?.c?.[starsIndex]?.v;
    const rating = Number(rawStars);
    const Stars = rawStars !== null && rawStars !== undefined &&
      Number.isInteger(rating) && rating >= 1 && rating <= 5 ? rating : null;
    return [{ Name, Review, Stars }];
  });
}

export async function getTestimonials() {
  const sheetId = import.meta.env.VITE_SHEETID;
  const tabId = import.meta.env.VITE_TESTIMONIALSSUBSHEETSID;
  if (!sheetId || tabId === undefined || tabId === "") return [];
  try {
    const url = new URL("https://docs.google.com/spreadsheets/d/" + encodeURIComponent(sheetId) + "/gviz/tq");
    url.searchParams.set("gid", tabId);
    url.searchParams.set("tqx", "out:json");
    url.searchParams.set("headers", "1");
    // Request the current sheet when a visitor reloads, rather than reusing
    // a cached response from before new reviews were added.
    url.searchParams.set("_", String(Date.now()));
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error("Testimonials request failed");
    const text = await response.text();
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start < 0 || end < start) throw new Error("Invalid testimonials response");
    const result = JSON.parse(text.slice(start, end + 1));
    if (result.status === "error") throw new Error("Testimonials sheet unavailable");
    return parseTestimonials(result.table);
  } catch (error) {
    console.error("Unable to load testimonials:", error.message);
    return [];
  }
}

