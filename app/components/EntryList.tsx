import type { Entry } from "@prisma/client";
import { useState } from "react";
import { Form, useFetcher } from "react-router";

import { isScheduled } from "../utils/schedule";
import type { EntryPageText } from "./EntryPage";

interface EntryListProps {
  text: EntryPageText;
  entries: Entry[];
  timezone?: string;
  now: number;
}

export default function EntryList({
  text,
  entries,
  timezone = "UTC",
  now,
}: EntryListProps) {
  const fetcher = useFetcher();
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  // Show the new order right away, while it is still being saved
  const pending = fetcher.formData?.getAll("ids");
  const ordered = pending
    ? [...entries].sort((a, b) => pending.indexOf(a.id) - pending.indexOf(b.id))
    : entries;

  const move = (id: string, to: number) => {
    const ids = ordered.map((entry) => entry.id);
    const from = ids.indexOf(id);
    if (from < 0 || from === to || to < 0 || to >= ids.length) return;

    ids.splice(to, 0, ...ids.splice(from, 1));

    const data = new FormData();
    data.append("intent", "reorder");
    ids.forEach((entryId) => data.append("ids", entryId));
    fetcher.submit(data, { method: "post" });
  };

  const endDrag = () => {
    setDragId(null);
    setOverId(null);
  };

  if (entries.length === 0) {
    return (
      <s-box padding="large">
        <s-stack direction="block" gap="base">
          <s-heading>{text.emptyHeading}</s-heading>
          <s-paragraph>{text.emptyMessage}</s-paragraph>
        </s-stack>
      </s-box>
    );
  }

  return (
    <s-stack direction="block" gap="base">
      {text.reorderable && (
        <s-text color="subdued">
          The top item has the highest priority. Drag the handle or use the
          arrows to reorder.
        </s-text>
      )}

      {ordered.map((entry, index) => {
        const modalId = `delete-modal-${entry.id}`;

        const scheduled = isScheduled(entry, now);

        const status = !entry.published
          ? "Draft"
          : scheduled
            ? "Scheduled"
            : "Published";

        return (
          <div
            key={entry.id}
            data-entry
            onDragOver={(event) => {
              if (!dragId) return;
              event.preventDefault();
              setOverId(entry.id);
            }}
            onDrop={(event) => {
              if (!dragId) return;
              event.preventDefault();
              move(dragId, index);
              endDrag();
            }}
            style={{
              borderRadius: 8,
              opacity: dragId === entry.id ? 0.5 : 1,
              outline:
                overId === entry.id && dragId !== entry.id
                  ? "2px solid #005bd3"
                  : "none",
            }}
          >
            <s-box padding="base" borderWidth="base" borderRadius="base">
              <s-stack direction="block" gap="base">
                {text.reorderable && (
                  <s-grid
                    gridTemplateColumns="1fr auto"
                    gap="base"
                    alignItems="center"
                  >
                    <s-stack direction="inline" gap="small" alignItems="center">
                      <div
                        draggable
                        title="Drag to reorder"
                        style={{ cursor: "grab", padding: 4 }}
                        onDragStart={(event) => {
                          const card =
                            event.currentTarget.closest("[data-entry]");
                          if (card)
                            event.dataTransfer.setDragImage(card, 20, 20);
                          // Firefox needs some data before it will start a drag
                          event.dataTransfer.setData("text/plain", entry.id);
                          setDragId(entry.id);
                        }}
                        onDragEnd={endDrag}
                      >
                        <s-icon type="drag-handle" />
                      </div>
                      <s-text type="strong">Priority {index + 1}</s-text>
                    </s-stack>

                    <s-stack direction="inline" gap="small">
                      {/* "|| undefined": React 18 would write disabled="false" */}
                      <s-button
                        type="button"
                        icon="arrow-up"
                        accessibilityLabel={`Move ${entry.title} up`}
                        disabled={index === 0 || undefined}
                        onClick={() => move(entry.id, index - 1)}
                      />
                      <s-button
                        type="button"
                        icon="arrow-down"
                        accessibilityLabel={`Move ${entry.title} down`}
                        disabled={index === ordered.length - 1 || undefined}
                        onClick={() => move(entry.id, index + 1)}
                      />
                    </s-stack>
                  </s-grid>
                )}

                <s-heading>{entry.title}</s-heading>
                <s-paragraph>{entry.content}</s-paragraph>

                <s-text>Status: {status}</s-text>

                {scheduled && entry.scheduledAt && (
                  <s-text color="subdued">
                    Scheduled for:{" "}
                    {new Intl.DateTimeFormat("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: timezone,
                    }).format(entry.scheduledAt)}
                  </s-text>
                )}

                <s-stack direction="inline" gap="base">
                  <s-button
                    variant="primary"
                    href={`${text.path}?edit=${entry.id}`}
                  >
                    Edit
                  </s-button>

                  <s-button
                    variant="primary"
                    tone="critical"
                    command="--show"
                    commandFor={modalId}
                    type="button"
                  >
                    Delete
                  </s-button>
                </s-stack>

                {/* Delete confirmation */}
                <Form method="post">
                  <input type="hidden" name="intent" value="delete" />
                  <input type="hidden" name="id" value={entry.id} />

                  <s-modal
                    id={modalId}
                    heading={`${text.deleteLabel}?`}
                    size="small"
                  >
                    <s-paragraph>
                      Are you sure you want to delete &quot;{entry.title}&quot;?
                      This action cannot be undone.
                    </s-paragraph>

                    <s-button
                      slot="primary-action"
                      variant="primary"
                      tone="critical"
                      type="submit"
                    >
                      {text.deleteLabel}
                    </s-button>

                    <s-button
                      slot="secondary-actions"
                      variant="secondary"
                      command="--hide"
                      commandFor={modalId}
                      type="button"
                    >
                      Cancel
                    </s-button>
                  </s-modal>
                </Form>
              </s-stack>
            </s-box>
          </div>
        );
      })}
    </s-stack>
  );
}
