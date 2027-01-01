import { useEffect, useRef, useState } from "react";
import { Form } from "react-router";

import type { ValidationErrors } from "../utils/entry-validation.server";
import { isScheduled, toStoreDateTime } from "../utils/schedule";
import type { EntryPageText } from "./EntryPage";
import TimeField from "./TimeField";

// What the action returns when validation fails
export interface FailedSubmission {
  values: {
    title: string;
    content: string;
    published: string;
    scheduledDate?: string;
    scheduledTime?: string;
  };
  errors: ValidationErrors;
  editingId: string | null;
}

interface EntryFormProps {
  text: EntryPageText;
  timezone?: string;
  now: number;
  // Set when editing, left out when creating
  entry?: {
    id: string;
    title: string;
    content: string;
    published: boolean;
    scheduledAt: Date | null;
  };
  failed: FailedSubmission | null;
}

interface ScheduleFieldsProps {
  timezone: string;
  now: number;
  date: string;
  time: string;
  errors?: ValidationErrors;
}

// A separate component, so the date listener starts whenever these fields appear
function ScheduleFields({
  timezone,
  now,
  date,
  time,
  errors,
}: ScheduleFieldsProps) {
  const [chosenDate, setChosenDate] = useState(date);
  const dateRef = useRef<HTMLElementTagNameMap["s-date-field"]>(null);

  // The time picker needs to know which day is chosen
  useEffect(() => {
    const field = dateRef.current;
    if (!field) return;

    const handleDate = () => setChosenDate(field.value);

    field.addEventListener("input", handleDate);
    field.addEventListener("change", handleDate);
    return () => {
      field.removeEventListener("input", handleDate);
      field.removeEventListener("change", handleDate);
    };
  }, []);

  return (
    <s-query-container>
      <s-grid
        gridTemplateColumns="@container (inline-size < 400px) 1fr, 1fr 1fr"
        gap="base"
      >
        <s-date-field
          ref={dateRef}
          label="Publish date"
          name="scheduledDate"
          allow={`${toStoreDateTime(new Date(now), timezone).date}--`}
          value={date}
          error={errors?.scheduledDate}
        />

        {/* The wrapper keeps the field and its popover in one grid cell */}
        <s-box>
          <TimeField
            label="Publish time (24-hour)"
            name="scheduledTime"
            details={`Store timezone: ${timezone}`}
            value={time}
            date={chosenDate}
            timezone={timezone}
            now={now}
            error={errors?.scheduledTime}
          />
        </s-box>
      </s-grid>
    </s-query-container>
  );
}

export default function EntryForm({
  text,
  entry,
  failed,
  now,
  timezone = "UTC",
}: EntryFormProps) {
  const isAnnouncement = text.type === "announcement";
  const upcoming = entry && isScheduled(entry, now) ? entry.scheduledAt : null;
  const saved = entry?.scheduledAt?.getTime();
  // Prefill only a time that is still ahead; a past one could not be saved again
  const prefill =
    entry?.scheduledAt && saved && saved > now
      ? toStoreDateTime(entry.scheduledAt, timezone)
      : null;

  const [status, setStatus] = useState(
    failed?.values.published ??
      (upcoming ? "scheduled" : String(entry?.published ?? false)),
  );

  // React 18 does not pass onChange through to web components such as s-select
  const statusRef = useRef<HTMLElementTagNameMap["s-select"]>(null);

  useEffect(() => {
    const select = statusRef.current;
    if (!select) return;

    const handleChange = () => setStatus(select.value);

    select.addEventListener("change", handleChange);
    return () => select.removeEventListener("change", handleChange);
  }, []);

  return (
    <Form method="post">
      <input type="hidden" name="intent" value={entry ? "update" : "create"} />
      {entry && <input type="hidden" name="id" value={entry.id} />}
      <input type="hidden" name="type" value={text.type} />

      <s-stack direction="block" gap="base">
        <s-text-field
          label={text.titleLabel}
          name="title"
          required
          value={failed?.values.title ?? entry?.title ?? ""}
        />

        {failed?.errors.title && (
          <s-text color="base">{failed.errors.title}</s-text>
        )}

        <s-text-area
          label={text.contentLabel}
          name="content"
          required
          rows={4}
          value={failed?.values.content ?? entry?.content ?? ""}
        />

        {failed?.errors.content && (
          <s-text color="base">{failed.errors.content}</s-text>
        )}

        <s-select
          ref={statusRef}
          label="Publication status"
          name="published"
          value={status}
          error={failed?.errors.published}
        >
          <s-option value="false">Draft</s-option>
          <s-option value="true">
            {isAnnouncement ? "Publish now" : "Published"}
          </s-option>
          {isAnnouncement && (
            <s-option value="scheduled">Schedule for later</s-option>
          )}
        </s-select>

        {isAnnouncement && status === "scheduled" && (
          <ScheduleFields
            timezone={timezone}
            now={now}
            date={failed?.values.scheduledDate ?? prefill?.date ?? ""}
            time={failed?.values.scheduledTime ?? prefill?.time ?? ""}
            errors={failed?.errors}
          />
        )}

        {entry ? (
          <s-stack direction="inline" gap="base">
            <s-button variant="primary" type="submit">
              Save changes
            </s-button>

            <s-button variant="secondary" href={text.path}>
              Cancel
            </s-button>
          </s-stack>
        ) : (
          <s-button variant="primary" type="submit">
            {text.createLabel}
          </s-button>
        )}
      </s-stack>
    </Form>
  );
}
