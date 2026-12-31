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
}

interface EntryPageProps {
  text: EntryPageText;
  entries: Entry[];
  editingEntry: Entry | null;
  actionData: FailedSubmission | undefined;
}

export default function EntryPage({
  text,
  entries,
  editingEntry,
  actionData,
}: EntryPageProps) {
  // Show failed values and errors only on the form that was submitted
  const editFailed =
    actionData && actionData.editingId === editingEntry?.id ? actionData : null;
  const createFailed =
    actionData && actionData.editingId === null ? actionData : null;

  return (
    <s-page heading={text.pageHeading}>
      {editingEntry && (
        <s-section heading={text.editHeading}>
          <EntryForm text={text} entry={editingEntry} failed={editFailed} />
        </s-section>
      )}

      <s-section heading={text.createLabel}>
        <EntryForm text={text} failed={createFailed} />
      </s-section>

      <s-section heading={text.listHeading}>
        <EntryList text={text} entries={entries} />
      </s-section>
    </s-page>
  );
}
