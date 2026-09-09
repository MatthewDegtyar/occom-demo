// Archived-demo configuration.
//
// This deployment runs against a generated stand-in dataset, so free-text
// search is locked to a single query that is known to return a full set of
// results across both search surfaces (courses and professors).

export const DEMO_QUERY = "machine learning";
export const DEMO_QUERY_LABEL = "Machine Learning";
export const DEMO_SENSITIVITY = 500;

export const MARKET_SEARCH_HREF = `/market/search/${encodeURIComponent(
  DEMO_QUERY
)}?s=${DEMO_SENSITIVITY}`;

export const PROFESSOR_SEARCH_HREF = `/professors/search/${encodeURIComponent(
  DEMO_QUERY
)}?s=${DEMO_SENSITIVITY}`;

/** Route segments arrive percent-encoded in some code paths; decode defensively. */
export function decodeQuerySegment(raw: string | undefined): string {
  let out = (raw ?? "").replace(/\+/g, " ");
  try {
    out = decodeURIComponent(out);
  } catch {
    // Malformed escape sequence — fall through with the raw value.
  }
  return out;
}

export function isDemoQuery(raw: string | undefined): boolean {
  return decodeQuerySegment(raw).trim().toLowerCase() === DEMO_QUERY;
}
