'use client';

import { Bookmark } from "lucide-react";
import Drawer from "@/components/Drawer";
import { SealChip } from "@/components/ui";
import { dialects } from "@/data/staticData";

export const ALL_DIALECTS = dialects.map(d => d.id);
export const SORTS = [["relevance", "Relevance"], ["a-z", "A – Z"], ["z-a", "Z – A"]];

// "daily_life" -> "Daily life"
export function categoryName(id) {
  if (id === "food") return "Food & Drink";
  const words = (id || "").replace(/[_\s]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

// The same controls in the computer sidebar and the phone sheet. Dialect and
// sort come first and stay put; only the long category list scrolls.
export function FilterFields({ filters, setFilters, categories, signedIn }) {
  const { dialects: chosen, category, sort, saved } = filters;
  const set = patch => setFilters(f => ({ ...f, ...patch }));
  const radio = (checked, onClick, label, key) => (
    <button key={key} type="button" role="radio" aria-checked={checked} onClick={onClick} className="filter-radio">
      {label}
    </button>
  );
  return (
    <>
      <div className="filter-pinned">
        <div role="group" aria-label="Dialects">
          <div className="filter-head">
            <span className="filter-heading">Dialects</span>
            <button type="button" className="filter-text-btn" onClick={() => set({ dialects: ALL_DIALECTS })}>All</button>
            <button type="button" className="filter-text-btn" onClick={() => set({ dialects: [] })}>None</button>
          </div>
          {dialects.map(d => {
            const on = chosen.includes(d.id);
            return (
              <label key={d.id} className="filter-check">
                <input type="checkbox" checked={on} style={{ accentColor: d.color }}
                  onChange={() => set({ dialects: ALL_DIALECTS.filter(id => (id === d.id ? !on : chosen.includes(id))) })} />
                <SealChip dialect={d} size={24} active={on} /> {d.name}
              </label>
            );
          })}
        </div>
        <div role="radiogroup" aria-label="Sort by">
          <div className="filter-heading">Sort by</div>
          <div className="filter-sorts">
            {SORTS.map(([v, label]) => radio(sort === v, () => set({ sort: v }), label, v))}
          </div>
        </div>
        {signedIn && (
          <label className="filter-check">
            <input type="checkbox" checked={saved} onChange={() => set({ saved: !saved })} style={{ accentColor: "#2F6B5A" }} />
            <Bookmark size={16} color="#2F6B5A" fill={saved ? "#2F6B5A" : "none"} aria-hidden /> Show saved only
          </label>
        )}
      </div>
      <div className="filter-categories" role="radiogroup" aria-label="Categories">
        <div className="filter-heading">Categories</div>
        <div className="filter-category-list">
          {radio(category === "all", () => set({ category: "all" }), "All categories", "all")}
          {categories.map(c => radio(category === c, () => set({ category: c }), categoryName(c), c))}
        </div>
      </div>
    </>
  );
}

// Phones: the filters in a sheet from the bottom, over the bottom bar.
export function FilterSheet({ onClose, onReset, count, children }) {
  return (
    <Drawer id="dictionary-filters" className="filter-sheet" sheet title="Filters" onClose={onClose}
      tools={<button type="button" className="filter-text-btn" onClick={onReset}>Reset</button>}
      foot={<button type="button" className="btn btn-ink btn-lg" onClick={onClose}>Show {count} {count === "1" ? "phrase" : "phrases"}</button>}>
      {children}
    </Drawer>
  );
}
