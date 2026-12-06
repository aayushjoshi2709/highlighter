import { openDocument } from "../../shared/open";
import { deleteDocument } from "../../shared/repo";
import { domainOf, formatDate } from "../../shared/util";
import type { Data } from "./App";
import { HighlightList } from "./HighlightList";
import { exportDocumentText, exportJson, exportMarkdown } from "./io";
import { useDashboard } from "./store";

/** One document: its actions, then every highlight in it. */
export function DocumentDetail({ data, documentId }: { data: Data; documentId: string | null }) {
  const go = useDashboard((s) => s.go);
  const doc = data.documents.find((d) => d.id === documentId);

  if (!doc) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6 sm:py-6">
        <button className="btn-ghost -ml-2 mb-3" onClick={() => go("documents")}>← Documents</button>
        <p className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">This document is no longer available.</p>
      </div>
    );
  }

  const highlights = data.highlights.filter((h) => h.source.documentId === doc.id);
  const ids = highlights.map((h) => h.id);
  const where = doc.url ? (doc.type === "webpage" ? doc.url : domainOf(doc.url) || doc.url) : doc.localFile ? "Imported file (on this device)" : "Imported file (not on this device)";

  return (
    <div>
      <div className="mx-auto max-w-4xl px-4 pt-5 sm:px-6 sm:pt-6">
        <button className="btn-ghost -ml-2 mb-3" onClick={() => go("documents")}>← Documents</button>
        <div className="mb-4 flex flex-col gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold sm:text-xl" title={doc.title}>{doc.title}</h1>
            <p className="truncate text-xs text-slate-500" title={doc.url}>
              {where} · {highlights.length} highlight{highlights.length === 1 ? "" : "s"} · last modified {formatDate(doc.updatedAt)}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-3">
            <button className="btn" onClick={() => openDocument(doc)}>Open</button>
            <button className="btn" disabled={!ids.length} title="Only the highlighted text, as a .txt file" onClick={() => exportDocumentText(doc.title, highlights)}>Export text</button>
            <button className="btn" disabled={!ids.length} onClick={() => void exportMarkdown(ids)}>Export Markdown</button>
            <button className="btn" disabled={!ids.length} onClick={() => void exportJson(ids)}>Export JSON</button>
            <button
              className="btn-danger"
              onClick={() => {
                if (confirm(`Delete “${doc.title}” and its ${highlights.length} highlight${highlights.length === 1 ? "" : "s"}?`)) {
                  void deleteDocument(doc.id).then(() => go("documents"));
                }
              }}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
      <HighlightList data={data} section="all" documentId={doc.id} />
    </div>
  );
}
