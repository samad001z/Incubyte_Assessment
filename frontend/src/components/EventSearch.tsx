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
      <Field label="Event name" name="name" type="search" />
      <button type="submit">Search</button>
      <Field label="Venue" name="venue" />
      <label htmlFor="category">Category</label>
      <select id="category" name="category">
        <option value="">Any</option>
        {categories.map((category) => (
          <option key={category}>{category}</option>
        ))}
      </select>
      <Field label="From" name="from" type="date" />
      <Field label="To" name="to" type="date" />
      <Field label="Min price" name="minPrice" type="number" />
      <Field label="Max price" name="maxPrice" type="number" />
    </form>
  );
}
