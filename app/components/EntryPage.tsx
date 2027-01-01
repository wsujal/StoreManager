import type { Entry } from "@prisma/client";

import type { EntryType } from "../models/entry.server";
import EntryForm, { type FailedSubmission } from "./EntryForm";
import EntryList from "./EntryList";

// Wording that differs between the announcement and FAQ pages
export interface EntryPageText {
  type: EntryType;
  path: string;
  pageHeading: string;
  editHeading: string;
  createLabel: string;
  titleLabel: string;
  contentLabel: string;
  listHeading: string;
  emptyHeading: string;
  emptyMessage: string;
  deleteLabel: string;
  reorderable?: boolean;
}

interface EntryPageProps {
  text: EntryPageText;
  entries: Entry[];
  editingEntry: Entry | null;
  actionData: FailedSubmission | null | undefined;
  timezone?: string;
  now: number;
}

export default function EntryPage({
  text,
  entries,
  editingEntry,
  actionData,
  timezone,
  now,
}: EntryPageProps) {
  // Show failed values and errors only on the form that was submitted
  const editFailed =
    actionData && actionData.editingId === editingEntry?.id ? actionData : null;
  const createFailed =
    actionData && actionData.editingId === null ? actionData : null;

  // A new key after each create gives the create form a clean slate
  const createKey = Math.max(0, ...entries.map((e) => e.createdAt.getTime()));

  return (
    <s-page heading={text.pageHeading}>
      {editingEntry && (
        <s-section heading={text.editHeading}>
          <EntryForm
            key={editingEntry.id}
            text={text}
            entry={editingEntry}
            failed={editFailed}
            timezone={timezone}
            now={now}
          />
        </s-section>
      )}

      <s-section heading={text.createLabel}>
        <EntryForm
          key={createKey}
          text={text}
          failed={createFailed}
          timezone={timezone}
          now={now}
        />
      </s-section>

      <s-section heading={text.listHeading}>
        <EntryList
          text={text}
          entries={entries}
          timezone={timezone}
          now={now}
        />
      </s-section>
    </s-page>
  );
}
