'use client';

import { useId, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { Search, X } from 'lucide-react';
import {
  fetchArticleTexts,
  setJournalQuery,
  useJournalQuery,
  useListPassed,
} from '@/components/layout/blog-search-store';
import { cn } from '@/lib/utils';

/**
 * Searches the Journal. It filters the list on the page as you type, rather than
 * opening a second list of its own up here.
 *
 * The header renders it twice, inline from lg and on a row of its own below
 * that. The words live in the store, so the two agree, and `display: none` keeps
 * the idle one out of the tab order. The row folds away past the end of the list,
 * where a phone's screen is better spent on the booking band and the footer.
 */
export function BlogSearchField({
  onDark,
  hidden = false,
  className,
}: {
  onDark: boolean;
  /** The open menu covers this, so it leaves the tab order. */
  hidden?: boolean;
  /** Width, and which breakpoint this copy belongs to. */
  className?: string;
}) {
  const pathname = usePathname();
  const query = useJournalQuery();
  const listPassed = useListPassed();
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  if (pathname !== '/blog') return null;

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        // The list is already filtered. This puts a phone's keyboard away.
        inputRef.current?.blur();
      }}
      className={cn(
        'relative flex h-12 items-center rounded-full border transition-[height,opacity,visibility,background-color,border-color] duration-300 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2',
        onDark
          ? 'border-mount/30 bg-ink-raised/70 text-mount has-[input:focus-visible]:outline-eosin-light'
          : 'border-ink/25 bg-mount/80 text-ink has-[input:focus-visible]:outline-eosin-deep',
        hidden && 'pointer-events-none opacity-0',
        listPassed &&
          'max-lg:not-focus-within:invisible max-lg:not-focus-within:h-0 max-lg:not-focus-within:opacity-0',
        className,
      )}
    >
      <label htmlFor={inputId} className="sr-only">
        Search the Journal
      </label>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-4 size-[1.15rem] -translate-y-1/2"
      />

      <input
        id={inputId}
        ref={inputRef}
        type="search"
        enterKeyHint="search"
        value={query}
        onFocus={fetchArticleTexts}
        onChange={(event) => setJournalQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && query) {
            event.preventDefault();
            setJournalQuery('');
          }
        }}
        placeholder="Search the Journal"
        autoComplete="off"
        tabIndex={hidden ? -1 : 0}
        className={cn(
          // 16px at least, or iOS zooms the page in when the field takes focus.
          'size-full min-w-0 rounded-full bg-transparent pl-11 font-body text-base outline-none',
          '[&::-webkit-search-cancel-button]:hidden',
          query ? 'pr-12' : 'pr-4',
          onDark ? 'placeholder:text-mount/70' : 'placeholder:text-dusk',
        )}
      />

      {query && (
        <button
          type="button"
          onClick={() => {
            setJournalQuery('');
            inputRef.current?.focus();
          }}
          tabIndex={hidden ? -1 : 0}
          aria-label="Clear search"
          className="absolute top-1/2 right-0 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full transition-colors duration-300 hover:text-eosin"
        >
          <X aria-hidden className="size-[1.1rem]" />
        </button>
      )}
    </form>
  );
}
