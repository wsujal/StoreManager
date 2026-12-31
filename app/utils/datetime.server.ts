function getParts(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  return Object.fromEntries(
    parts.map((part) => [part.type, Number(part.value)])
  );
}

export function parseDateTimeInTimezone(
  value: string,
  timezone: string
): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);

  if (!match) return null;

  const [, year, month, day, hour, minute] = match.map(Number);

  const target = Date.UTC(year, month - 1, day, hour, minute);

  const check = new Date(target);

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day ||
    check.getUTCHours() !== hour ||
    check.getUTCMinutes() !== minute
  ) {
    return null;
  }

  try {
    const candidates = new Set<number>();

    for (let offset = -36; offset <= 36; offset += 6) {
      const sample = new Date(target + offset * 60 * 60 * 1000);
      const parts = getParts(sample, timezone);

      const representedAsUtc = Date.UTC(
        parts.year,
        parts.month - 1,
        parts.day,
        parts.hour,
        parts.minute,
        parts.second
      );

      const timezoneOffset = representedAsUtc - sample.getTime();

      candidates.add(target - timezoneOffset);
    }

    const validCandidates = [...candidates]
      .filter((timestamp) => {
        const parts = getParts(new Date(timestamp), timezone);

        return (
          parts.year === year &&
          parts.month === month &&
          parts.day === day &&
          parts.hour === hour &&
          parts.minute === minute
        );
      })
      .sort((a, b) => a - b);

    if (validCandidates.length === 0) return null;

    return new Date(validCandidates[0]);
  } catch {
    return null;
  }
}