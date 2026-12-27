import { Check, ChevronDown, Search, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { norm } from '../data/catalogDetails';

export interface FilterOption {
  name: string;
  /** How many perfumes would be shown with this chosen. */
  count: number;
}

interface FilterSearchProps {
  /** For example "brands", used in the placeholder and messages. */
  noun: string;
  options: FilterOption[];
  values: string[];
  onChange: (next: string[]) => void;
  renderIcon?: (name: string) => ReactNode;
}

// Matches the transition on .fold.
const UNFOLD_MS = 360;

/** Search box that opens a list to tick choices in. Closed, it shows the choices as chips. */
export function FilterSearch({ noun, options, values, onChange, renderIcon }: FilterSearchProps) {
  const [open, setOpen] = useState(false);
  // The list is built on first use, so its pictures are not downloaded before then.
  const [used, setUsed] = useState(false);
  const [text, setText] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  // Updated on opening and typing only, so rows never move under the pointer.
  const [deadEnds, setDeadEnds] = useState<ReadonlySet<string>>(new Set());
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();

  const wanted = norm(text);
  // Choices that lead somewhere come first, then names that start with the text.
  const rank = ({ name }: FilterOption) =>
    (deadEnds.has(name) ? 2 : 0) + (norm(name).startsWith(wanted) ? 0 : 1);
  const shown = options
    .filter(({ name }) => norm(name).includes(wanted))
    .sort((a, b) => rank(a) - rank(b));

  const isDisabled = ({ name, count }: FilterOption) => count === 0 && !values.includes(name);
  const refreshOrder = () =>
    setDeadEnds(new Set(options.filter(isDisabled).map(({ name }) => name)));

  const show = () => {
    if (!open) refreshOrder();
    setUsed(true);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    setText('');
    setActiveIndex(-1);
  };

  useEffect(() => {
    if (!open) return;
    // On click rather than blur: closing moves the page, so the click must land first.
    const handleClick = (e: MouseEvent) => {
      if (!e.composedPath().includes(rootRef.current!)) close();
    };
    const timer = window.setTimeout(
      () => rootRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
      UNFOLD_MS,
    );
    document.addEventListener('click', handleClick);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('click', handleClick);
    };
  }, [open]);

  const toggle = (option: FilterOption) => {
    if (isDisabled(option)) return;
    onChange(
      values.includes(option.name)
        ? values.filter((value) => value !== option.name)
        : [...values, option.name],
    );
    // Typing again starts a new search.
    inputRef.current?.select();
  };

  const moveTo = (index: number) => {
    const next = Math.max(0, Math.min(shown.length - 1, index));
    setActiveIndex(next);
    listRef.current?.children[next]?.scrollIntoView({ block: 'nearest' });
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        e.preventDefault();
        if (open) moveTo(activeIndex + (e.key === 'ArrowDown' ? 1 : -1));
        else show();
        break;
      case 'Enter': {
        e.preventDefault();
        const option = shown[activeIndex];
        if (open && option) toggle(option);
        else show();
        break;
      }
      case 'Escape':
        if (!open) break;
        // Close only the list, not the filter drawer around it.
        e.stopPropagation();
        close();
        break;
      case 'Tab':
        close();
        break;
    }
  };

  return (
    <div ref={rootRef} className="scroll-my-3">
      <div
        className={`overflow-hidden rounded-lg border bg-well transition-[border-color,box-shadow] duration-300 ${
          open ? 'border-ink/40 shadow-soft' : 'border-line hover:border-ink/40'
        }`}
      >
        <div className="flex h-11 items-center gap-2.5 rounded-lg pl-3.5 -outline-offset-2 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-focus">
          <Search className="h-4 w-4 shrink-0 text-faint" strokeWidth={1.6} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label={`Search ${noun}`}
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={open && shown[activeIndex] ? `${id}-${activeIndex}` : undefined}
            autoComplete="off"
            value={text}
            placeholder={`Search ${noun}`}
            onClick={show}
            onChange={(e) => {
              show();
              refreshOrder();
              setText(e.target.value);
              setActiveIndex(e.target.value.trim() ? 0 : -1);
              listRef.current?.scrollTo({ top: 0 });
            }}
            onKeyDown={handleKeyDown}
            className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-faint sm:text-[13.5px]"
          />
          <button
            type="button"
            tabIndex={-1}
            aria-label={open ? `Close ${noun}` : `Show all ${noun}`}
            onClick={() => {
              if (open) {
                close();
              } else {
                show();
                inputRef.current?.focus();
              }
            }}
            className="grid h-full w-11 shrink-0 place-items-center text-faint hover:text-ink"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
              strokeWidth={1.6}
            />
          </button>
        </div>

        <div className="fold" data-closed={open ? undefined : ''} inert={!open}>
          <div>
            <ul
              ref={listRef}
              id={`${id}-list`}
              role="listbox"
              aria-label={noun}
              aria-multiselectable="true"
              className="thin-scrollbar max-h-[228px] overflow-y-auto overscroll-contain border-t border-line p-1.5"
            >
              {used &&
                shown.map((option, idx) => {
                  const selected = values.includes(option.name);
                  const disabled = isDisabled(option);
                  return (
                    <li
                      key={option.name}
                      id={`${id}-${idx}`}
                      role="option"
                      aria-selected={selected}
                      aria-disabled={disabled}
                      // Keep the cursor in the search box.
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => toggle(option)}
                      onMouseMove={() => setActiveIndex(idx)}
                      className={`flex min-h-9 items-center gap-2.5 rounded-md px-2 py-1 text-[13px] transition-colors duration-150 ${
                        disabled ? 'opacity-45' : 'cursor-pointer'
                      } ${idx === activeIndex && !disabled ? 'bg-paper' : ''} ${
                        selected ? 'font-semibold text-ink' : 'font-medium text-muted'
                      }`}
                    >
                      {renderIcon && (
                        <span className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full bg-paper text-ochre">
                          {renderIcon(option.name)}
                        </span>
                      )}
                      <span className="min-w-0 flex-1 leading-tight">{option.name}</span>
                      <span className="text-xs font-medium text-faint tabular-nums">
                        {option.count}
                        <span className="sr-only">
                          {option.count === 1 ? ' perfume' : ' perfumes'}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded border transition-colors duration-200 ${
                          selected ? 'border-night bg-night text-white' : 'border-line bg-well'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                    </li>
                  );
                })}
            </ul>
            {shown.length === 0 && (
              <p role="status" className="px-3.5 pb-4 text-[13px] break-words text-muted">
                No {noun} match “{text.trim()}”.
              </p>
            )}
          </div>
        </div>
      </div>

      {!open && values.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {values.map((value) => (
            <li key={value}>
              <button
                type="button"
                onClick={() => onChange(values.filter((other) => other !== value))}
                aria-label={`Remove ${value}`}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-cream py-1 pr-2.5 pl-3.5 text-left text-xs font-semibold text-ink transition-colors hover:bg-sand-light"
              >
                {value}
                <X className="h-3 w-3 shrink-0" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
