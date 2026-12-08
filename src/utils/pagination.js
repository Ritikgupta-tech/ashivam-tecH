/**
 * Extracts normalized total and totalPages from any backend paginated response.
 * Supports `{ pagination: { total, totalPages | pages } }` and legacy flat shapes.
 */
export function extractPagination(resData, itemCount = 0, limit = 15) {
  const meta = resData?.pagination || resData || {};
  const total = meta.total ?? resData?.total ?? itemCount;
  const totalPages =
    meta.totalPages ??
    meta.pages ??
    resData?.totalPages ??
    Math.max(1, Math.ceil(total / Math.max(1, limit)));
  return { total, totalPages };
}
