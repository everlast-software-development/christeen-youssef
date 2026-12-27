'use client';

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from 'react';
import Image from 'next/image';
import { Check, ChevronDown, Search } from 'lucide-react';
import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import { CONTROL } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { countries, getFlagImageUrl, type Country } from '@/data/countries';

/** What people type for these places, where the list has them under another name. */
const ALIASES: Record<string, string[]> = {
  AE: ['uae', 'emirates'],
  CD: ['drc'],
  CI: ['ivory coast'],
  CZ: ['czechia'],
  GB: ['uk', 'britain', 'great britain', 'england', 'scotland', 'wales'],
  KP: ['north korea'],
  KR: ['korea', 'south korea'],
  LA: ['laos'],
  MM: ['burma'],
  NL: ['holland'],
  PS: ['palestine'],
  SZ: ['eswatini'],
  TR: ['turkiye'],
  US: ['usa', 'america'],
  VN: ['vietnam'],
};

/** Of the places that share a dial code, the ones it nearly always means. */
const MAIN_HOLDERS = ['US', 'GB', 'RU', 'FI', 'NO', 'RE'];

/** Lower case, and without the accents: "Türkiye" and "turkiye" are one search. */
const plain = (value: string) =>
  value.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

/** How well a country answers a search, 0 being best. Null if it does not. */
function rank({ code, dialCode, name }: Country, needle: string) {
  // The dial code is typed as +971, 00971 and 971.
  const dialled = needle.replace(/^(\+|00)/, '');
  if (/^\d+$/.test(dialled)) {
    const digits = dialCode.slice(1);
    if (digits === dialled) return MAIN_HOLDERS.includes(code) ? 0 : 1;
    return digits.startsWith(dialled) ? 2 : null;
  }

  const names = [plain(name), ...(ALIASES[code] ?? [])];
  if (names.includes(needle) || code.toLowerCase() === needle) return 0;
  if (names.some((entry) => entry.startsWith(needle))) return 1;
  if (names.some((entry) => entry.includes(` ${needle}`))) return 2;
  return names.some((entry) => entry.includes(needle)) ? 3 : null;
}

/** Best first, because Enter takes the one at the top. Ties stay alphabetical. */
function search(query: string) {
  const needle = plain(query);
  if (!needle) return countries;

  return countries
    .map((entry) => ({ entry, rank: rank(entry, needle) }))
    .filter((match): match is { entry: Country; rank: number } => match.rank !== null)
    .sort((a, b) => a.rank - b.rank)
    .map(({ entry }) => entry);
}

/**
 * A phone number with the country picked separately.
 *
 * The dial code is offered as a choice from a list, so the number that reaches
 * the clinic is unambiguous: "050 123 4567" on its own could be half a dozen
 * countries.
 *
 * The number input is uncontrolled and takes whatever props it is handed, so
 * react-hook-form can `register()` straight into it. The country lives in the
 * parent, which needs it to send.
 */
export function PhoneField({
  country,
  onCountryChange,
  ...inputProps
}: ComponentPropsWithoutRef<'input'> & {
  country: Country;
  onCountryChange: (country: Country) => void;
  ref?: React.Ref<HTMLInputElement>;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const matches = useMemo(() => search(query), [query]);

  // The keyboard cursor, tagged with the term it was moved through, so a new
  // search starts at the top without an effect having to reset it.
  const [cursor, setCursor] = useState({ query, index: 0 });
  const active = cursor.query === query ? cursor.index : 0;

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  // Keep the highlighted row in view as the arrows walk past the fold. The list
  // is scrolled by hand: scrollIntoView would take the page along with it.
  useEffect(() => {
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (!open || !list || !row) return;

    const below = row.offsetTop + row.offsetHeight - list.clientHeight;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (below > list.scrollTop) list.scrollTop = below;
  }, [open, active]);

  const show = () => {
    // Opens at the country already chosen, not at Afghanistan.
    setCursor({ query: '', index: Math.max(countries.indexOf(country), 0) });
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  const choose = (entry: Country) => {
    onCountryChange(entry);
    close();
    triggerRef.current?.focus();
  };

  return (
    // Focus is tracked on the wrapper, so moving between the trigger, the search
    // box and the list does not close the menu under the focus moving into it.
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      {/* One outline around both controls, so the pair reads as one field. */}
      <div
        className={cn(
          CONTROL,
          'flex h-13 items-center rounded-full has-[[data-number]:focus-visible]:border-eosin-deep has-[[data-number]:focus-visible]:ring-1 has-[[data-number]:focus-visible]:ring-eosin-deep',
          inputProps['aria-invalid'] && 'border-destructive',
        )}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={() => (open ? close() : show())}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`Country code: ${country.name} ${country.dialCode}`}
          className="flex h-full shrink-0 cursor-pointer items-center gap-2 rounded-l-full pr-3 pl-6 transition-colors duration-300 hover:bg-rose-soft focus-visible:rounded-full! focus-visible:-outline-offset-2"
        >
          <Image
            src={getFlagImageUrl(country.code)}
            alt=""
            width={20}
            height={14}
            className="h-[0.875rem] w-5 shrink-0 rounded-[2px] object-cover"
          />
          <span className="tabular-nums">{country.dialCode}</span>
          <ChevronDown
            aria-hidden
            className={cn(
              'size-4 text-dusk transition-transform duration-300',
              open && 'rotate-180',
            )}
          />
        </button>

        <span aria-hidden className="h-6 w-px shrink-0 bg-ink/20" />

        <input
          data-number
          type="tel"
          inputMode="tel"
          // `tel-national`: the country is its own control, so the browser
          // should fill this with the national part only.
          autoComplete="tel-national"
          {...inputProps}
          className={`${CLEAR_OF_HEADER} h-full min-w-0 flex-1 rounded-r-full bg-transparent pr-6 pl-4 outline-none placeholder:text-dusk/80`}
        />
      </div>

      {open && (
        <div className="absolute top-full left-0 z-50 mt-2 w-full max-w-[26rem] overflow-hidden rounded-2xl border border-ink/50 bg-white">
          <div className="flex items-center gap-3 border-b border-ink/15 pr-4 pl-6">
            <Search aria-hidden className="size-4.5 shrink-0 text-dusk" />
            <input
              ref={searchRef}
              role="combobox"
              aria-expanded
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={
                matches[active] ? `${listId}-${matches[active].code}` : undefined
              }
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  close();
                  triggerRef.current?.focus();
                  return;
                }

                if (event.key === 'Enter') {
                  event.preventDefault();
                  if (matches[active]) choose(matches[active]);
                  return;
                }

                if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

                event.preventDefault();
                setCursor({
                  query,
                  index:
                    event.key === 'ArrowDown'
                      ? Math.min(active + 1, matches.length - 1)
                      : Math.max(active - 1, 0),
                });
              }}
              autoComplete="off"
              placeholder="Search country or code"
              aria-label="Search country or code"
              className="h-13 min-w-0 flex-1 bg-transparent text-[1.0625rem] text-ink outline-none placeholder:text-dusk/80"
            />
          </div>

          <div
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label="Country"
            // Lenis takes the page's wheel events, which would leave a nested
            // scroller frozen while the page moves behind it.
            data-lenis-prevent
            // Keeps focus in the search box. Safari does not focus a button when
            // it is pressed, so the press alone would close the menu.
            onMouseDown={(event) => event.preventDefault()}
            className="relative max-h-72 overflow-y-auto overscroll-contain py-1.5 [scrollbar-width:thin]"
          >
            {matches.length === 0 ? (
              <p className="px-6 py-5 text-base text-dusk">
                No country matches “{query.trim()}”.
              </p>
            ) : (
              matches.map((entry, index) => {
                const selected = entry.code === country.code;

                return (
                  <div
                    key={entry.code}
                    id={`${listId}-${entry.code}`}
                    role="option"
                    aria-selected={selected}
                    data-index={index}
                    onClick={() => choose(entry)}
                    onPointerMove={() => {
                      if (index !== active) setCursor({ query, index });
                    }}
                    className={cn(
                      'flex min-h-11 cursor-pointer items-center gap-3 px-6 py-1.5 text-base text-ink',
                      index === active &&
                        'bg-rose-soft forced-colors:outline-2 forced-colors:-outline-offset-2',
                    )}
                  >
                    {/* No flags here. Opening the list would fetch every one. */}
                    <span className="min-w-0 flex-1 truncate">{entry.name}</span>
                    <span className="shrink-0 text-dusk tabular-nums">
                      {entry.dialCode}
                    </span>
                    {selected && (
                      <Check aria-hidden className="size-4 shrink-0 text-eosin-deep" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
