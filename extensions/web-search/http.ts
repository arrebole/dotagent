export async function fetchWithTimeout(
  url: string,
  options: RequestInit & { timeoutMs?: number },
  signal?: AbortSignal,
): Promise<Response> {
  const { timeoutMs = 30_000, ...fetchOptions } = options;
  const controller = new AbortController();
  let timedOut = false;

  const abortFromCaller = () => controller.abort(signal?.reason);
  if (signal?.aborted) {
    abortFromCaller();
  } else {
    signal?.addEventListener("abort", abortFromCaller, { once: true });
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, { ...fetchOptions, signal: controller.signal });
    // 在计时器仍然有效时读取完整响应体，避免 fetch 只收到响应头后超时失效。
    const body = await response.arrayBuffer();
    return new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  } catch (error) {
    if (timedOut) {
      throw new Error(`Web search request timed out after ${timeoutMs}ms.`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abortFromCaller);
  }
}

const MAX_ERROR_LENGTH = 2000;

/** 服务商的错误内容可能回显密钥或过长，写入工具报错前先脱敏并截断。 */
export function providerError(providerName: string, status: number, message: string, apiKey: string): Error {
  const safe = message.replaceAll(apiKey, "[redacted]").slice(0, MAX_ERROR_LENGTH);
  return new Error(`${providerName} API error (${status}): ${safe}`);
}

/** 读取 JSON 对象；HTTP 失败或响应不是 JSON 对象时抛出可读的错误。 */
export async function readJson(providerName: string, response: Response, apiKey: string): Promise<Record<string, unknown>> {
  const text = await response.text();
  if (!response.ok) throw providerError(providerName, response.status, text, apiKey);
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`${providerName} API 返回非 JSON 响应 (HTTP ${response.status})。`);
  }
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(`${providerName} API 响应格式异常 (HTTP ${response.status})。`);
  }
  return data as Record<string, unknown>;
}
