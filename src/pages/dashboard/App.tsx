import { useLiveQuery } from "dexie-react-hooks";
import { useMemo } from "react";
import { db } from "../../shared/db";
import type { Collection, Document, Highlight, Tag } from "../../shared/types";
import { SyncDot } from "../../ui/common";
import { Collections } from "./Collections";
import { DocumentDetail } from "./DocumentDetail";
import { Documents } from "./Documents";
import { HighlightList } from "./HighlightList";
import { Settings } from "./Settings";
import { SECTIONS, useDashboard } from "./store";

export interface Data {
  highlights: Highlight[];
  documents: Document[];
  collections: Collection[];
  tags: Tag[];
}

const alive = <T extends { deletedAt?: number }>(rows: T[] | undefined) => (rows ?? []).filter((r) => !r.deletedAt);

function useData(): Data {
  const highlights = useLiveQuery(() => db.highlights.toArray(), []);
  const documents = useLiveQuery(() => db.documents.toArray(), []);
  const collections = useLiveQuery(() => db.collections.toArray(), []);
  const tags = useLiveQuery(() => db.tags.toArray(), []);
  return useMemo(
    () => ({
      highlights: alive(highlights),
      documents: alive(documents),
      collections: alive(collections).sort((a, b) => a.name.localeCompare(b.name)),
      tags: alive(tags).sort((a, b) => a.name.localeCompare(b.name)),
    }),
    [highlights, documents, collections, tags],
  );
}

export function App() {
  const data = useData();
  const { section, go, filters } = useDashboard();
  const counts: Record<string, number> = {
    all: data.highlights.length,
    web: data.highlights.filter((h) => h.source.type === "webpage").length,
    pdf: data.highlights.filter((h) => h.source.type === "pdf").length,
    favorites: data.highlights.filter((h) => h.favorite).length,
    collections: data.collections.length,
    documents: data.documents.length,
  };

  return (
    <div className="flex h-screen flex-col bg-slate-50 text-slate-800 md:flex-row">
      {/* Top bar on phones and narrow windows, side rail from md up. */}
      <nav className="flex shrink-0 flex-wrap items-center gap-x-2 border-b border-slate-200 bg-white px-2 md:w-56 md:flex-col md:items-stretch md:gap-0 md:border-b-0 md:border-r md:px-0">
        <div className="flex shrink-0 items-center gap-2 px-2 py-2 md:px-4 md:py-4">
          <img src="../icons/icon48.png" alt="" className="h-6 w-6 md:h-7 md:w-7" />
          <span className="whitespace-nowrap font-semibold">Highlighter</span>
        </div>
        <ul className="order-last flex w-full min-w-0 gap-1 overflow-x-auto pb-2 md:order-none md:w-auto md:flex-none md:flex-col md:overflow-visible md:px-2 md:pb-0">
          {SECTIONS.map((s) => (
            <li key={s.id} className="shrink-0">
              <button
                onClick={() => go(s.id, {})}
                aria-current={section === s.id ? "page" : undefined}
                className={`flex w-full items-center justify-between gap-2 whitespace-nowrap rounded-md px-3 py-2 text-left text-sm ${
                  section === s.id ? "bg-blue-50 font-medium text-blue-700" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {s.label}
                {counts[s.id] !== undefined && <span className="text-xs text-slate-400">{counts[s.id]}</span>}
              </button>
            </li>
          ))}
        </ul>
        <div className="ml-auto shrink-0 px-2 md:hidden">
          <SyncDot />
        </div>
        <div className="hidden border-t border-slate-200 px-4 py-3 md:block">
          <SyncDot />
        </div>
      </nav>

      <main className="min-h-0 min-w-0 flex-1 overflow-auto">
        {(section === "all" || section === "web" || section === "pdf" || section === "favorites") && <HighlightList data={data} section={section} />}
        {section === "collections" && <Collections data={data} />}
        {section === "documents" && <Documents data={data} />}
        {section === "document" && <DocumentDetail data={data} documentId={filters.documentId} />}
        {section === "settings" && <Settings />}
      </main>
    </div>
  );
}
