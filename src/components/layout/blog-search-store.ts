'use client';

import { useSyncExternalStore } from 'react';

/**
 * What the Journal is being filtered by. The address is the record of it, so a
 * filtered list can be sent to someone: `/blog?q=scar#conference`.
 *
 * The category stays in the hash because that is how other pages already link
 * here. The search goes in the query string, and lags the field by a moment:
 * browsers limit how often an address may be rewritten, and typing would hit
 * that.
 *
 * A module-level store because the search field is in the header and the list is
 * in the page. Not useSearchParams for the list itself: that would push the
 * whole prerendered page behind a Suspense boundary, and the HTML would ship
 * without the articles in it.
 */
const PATH = '/blog';
const WRITE_DELAY_MS = 300;

/** What is in the field. Null means nobody has typed, so the address decides. */
let typed: string | null = null;
let category = '';
let pending = 0;

/** The words of the articles, by slug. Null until someone goes to search them. */
let texts: Record<string, string> | null = null;
let fetching = false;

/** Whether the reader has gone past the end of the list, to what closes the page. */
let listPassed = false;

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

const addressQuery = () =>
  new URLSearchParams(window.location.search).get('q') ?? '';

function readQuery() {
  return typed ?? addressQuery();
}

function readCategory() {
  let hash = '';
  try {
    hash = decodeURIComponent(window.location.hash.slice(1)).toLowerCase();
  } catch {
    // A hand-edited hash can be a malformed escape.
  }

  // A hash that names an element is somewhere to jump to ("Skip to content" is
  // `#main`), so it leaves the filter as it was.
  if (!hash || !document.getElementById(hash)) category = hash;
  return category;
}

function writeAddress() {
  window.clearTimeout(pending);
  pending = 0;
  if (window.location.pathname !== PATH) return;

  const url = new URL(window.location.href);
  const query = readQuery().trim();
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  url.hash = category;

  if (url.href !== window.location.href) {
    window.history.replaceState(null, '', url);
  }
}

/** The address changed underneath the field: a link, or the back button. */
export function followAddress() {
  // Mid-word: the address is about to be written from the field, not read.
  if (pending) return;
  if (typed !== null && typed.trim() !== addressQuery()) typed = null;
  // Always, because whoever arrived on a filtered link has typed nothing and
  // still needs to be told that the filter is gone.
  emit();
}

function subscribe(onChange: () => void) {
  const onPop = () => {
    followAddress();
    onChange();
  };

  listeners.add(onChange);
  window.addEventListener('hashchange', onChange);
  window.addEventListener('popstate', onPop);

  return () => {
    listeners.delete(onChange);
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener('popstate', onPop);
  };
}

const none = () => '';

export function useJournalQuery() {
  return useSyncExternalStore(subscribe, readQuery, none);
}

export function useJournalCategory() {
  return useSyncExternalStore(subscribe, readCategory, none);
}

export function useListPassed() {
  return useSyncExternalStore(
    subscribe,
    () => listPassed,
    () => false,
  );
}

export function setListPassed(value: boolean) {
  if (listPassed === value) return;
  listPassed = value;
  emit();
}

/**
 * Null until the articles have arrived, which is the moment to start searching:
 * before that, a word that is only in the text would find nothing.
 */
export function useArticleTexts() {
  return useSyncExternalStore(
    subscribe,
    () => texts,
    () => null,
  );
}

/** Called as the field takes focus, so they are usually here before the first word is. */
export async function fetchArticleTexts() {
  if (texts || fetching) return;
  fetching = true;
  try {
    texts = (await import('@/lib/blog-texts')).articleTexts;
  } catch {
    // Offline, or the site was updated since this page was opened. Titles and
    // excerpts can still be searched.
    texts = {};
  }
  emit();
}

export function setJournalQuery(value: string) {
  typed = value;
  emit();
  window.clearTimeout(pending);
  pending = window.setTimeout(writeAddress, WRITE_DELAY_MS);
}

export function setJournalCategory(value: string) {
  category = value;
  writeAddress();
  emit();
}

export function clearJournalFilters() {
  typed = '';
  setJournalCategory('');
}

/** Called as the list unmounts, so the next visit starts from its own address. */
export function forgetJournalFilters() {
  window.clearTimeout(pending);
  pending = 0;
  typed = null;
  category = '';
  listPassed = false;
}
