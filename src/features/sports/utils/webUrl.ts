// API websites often omit a scheme. Never pass unvalidated URLs to Linking.
export function safeWebUrl(value: unknown, allowBareDomain = false): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (!text || /[\s\\\u0000-\u001f\u007f]/.test(text)) return undefined;
  const candidate =
    allowBareDomain && /^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i.test(text)
      ? `https://${text}`
      : text;
  try {
    const url = new URL(candidate);
    if (
      !['https:', 'http:'].includes(url.protocol) ||
      !url.hostname ||
      url.username ||
      url.password
    )
      return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}
