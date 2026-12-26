export const applyCarSearchFilter = (query: any, rawSearch: string) => {
  const cleaned = rawSearch.trim().replace(/[,()]/g, " ");
  if (!cleaned) return query;

  const tokens = cleaned.split(/\s+/).filter(Boolean).slice(0, 5);
  let nextQuery = query;

  for (const token of tokens) {
    const conditions = [
      `make.ilike.%${token}%`,
      `model.ilike.%${token}%`,
      `color.ilike.%${token}%`,
      `fuel_type.ilike.%${token}%`,
      `transmission.ilike.%${token}%`,
      `drive_type.ilike.%${token}%`,
      `engine.ilike.%${token}%`,
      `mileage.ilike.%${token}%`,
      `stock_id.ilike.%${token}%`,
      `vin.ilike.%${token}%`,
      `description.ilike.%${token}%`,
      `notes.ilike.%${token}%`,
      `status.ilike.%${token}%`,
    ];

    if (/^\d{4}$/.test(token)) {
      conditions.push(`year.eq.${token}`);
    }

    nextQuery = nextQuery.or(conditions.join(","));
  }

  return nextQuery;
};
