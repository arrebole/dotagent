import type { SearchRequest } from "./providers/types.ts";

/** 供只接受 YYYY-MM-DD 的服务商校验 startDate/endDate。 */
export function validateDateRange(providerName: string, { startDate, endDate }: SearchRequest): void {
  for (const [name, value] of [["startDate", startDate], ["endDate", endDate]] as const) {
    if (value !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      throw new Error(`${providerName} 的 ${name} 必须使用 YYYY-MM-DD 格式。`);
    }
  }
  if (startDate && endDate && startDate > endDate) {
    throw new Error(`${providerName} 的 startDate 不能晚于 endDate。`);
  }
}
