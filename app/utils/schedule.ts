// Shared by the form and the list, so both agree on what "scheduled" means
export function isScheduled(
  entry: { published: boolean; scheduledAt: Date | null },
  now: number,
) {
  return (
    entry.published &&
    entry.scheduledAt !== null &&
    entry.scheduledAt.getTime() > now
  );
}

// Splits a Date into the store's local "YYYY-MM-DD" and "HH:MM"
export function toStoreDateTime(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${values.hour}:${values.minute}`,
  };
}
