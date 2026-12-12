import type { FormEvent } from 'react';
import { Field } from './Field';

type EventSearchProps = { categories: string[]; onSearch: (query: string) => void };

export function EventSearch({ categories, onSearch }: EventSearchProps) {
  function handleSubmit(submission: FormEvent<HTMLFormElement>) {
    submission.preventDefault();
    const filters = new URLSearchParams();
    for (const [name, value] of new FormData(submission.currentTarget)) {
      if (value) filters.set(name, value as string);
    }
    // Dates cover whole days in the user's own time zone.
    const from = filters.get('from');
    const to = filters.get('to');
    if (from) filters.set('from', new Date(`${from}T00:00`).toISOString());
    if (to) filters.set('to', new Date(`${to}T23:59:59.999`).toISOString());
    onSearch(filters.toString());
  }

  return (
    <form id="event-search" onSubmit={handleSubmit} onReset={() => onSearch('')}>
      <div className="grid grid-cols-[1fr_auto] items-end gap-3">
        <Field label="Event name" name="name" type="search" />
        <button
          type="submit"
          className="h-12 bg-velvet px-6 font-semibold transition-colors hover:bg-velvet-deep active:translate-y-px sm:px-10"
        >
          Search
        </button>
      </div>

      <details className="mt-2">
        <summary className="w-fit cursor-pointer py-2.5 text-sm font-medium text-dust transition-colors hover:text-lamp">
          More filters
        </summary>
        <div className="grid grid-cols-2 gap-4 pt-2 pb-4 sm:grid-cols-3 lg:grid-cols-[2fr_1.4fr_1.2fr_1.2fr_1fr_1fr]">
          <Field label="Venue" name="venue" />
          <div className="grid gap-2">
            <label htmlFor="category" className="text-sm font-medium">
              Category
            </label>
            <select
              id="category"
              name="category"
              className="h-12 w-full border border-rail bg-aisle px-3 text-base capitalize"
            >
              <option value="">Any</option>
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </div>
          <Field label="From" name="from" type="date" />
          <Field label="To" name="to" type="date" />
          <Field label="Min price" name="minPrice" type="number" step="any" />
          <Field label="Max price" name="maxPrice" type="number" step="any" />
        </div>
      </details>
    </form>
  );
}
