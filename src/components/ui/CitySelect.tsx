import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { DURATION, EASE_DAWN } from '../../lib/motion';
import { formatUtcOffset, getTimeZoneOffsetMinutes } from '../../lib/plan';
import { City, Language } from '../../types';

export interface CitySelectProps {
  id?: string;
  label: string;
  cities: City[];
  valueId: string;
  onChange: (cityId: string) => void;
  departureDate: string;
  lang: Language;
  icon?: React.ReactNode;
  searchPlaceholder: string;
  emptyLabel: string;
  autoFocusTrigger?: boolean;
  hasError?: boolean;
}

export const CitySelect: React.FC<CitySelectProps> = ({
  id,
  label,
  cities,
  valueId,
  onChange,
  departureDate,
  lang,
  icon,
  searchPlaceholder,
  emptyLabel,
  autoFocusTrigger,
  hasError,
}) => {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightIndex, setHighlightIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selectId = id || React.useId();

  const selectedCity = useMemo(
    () => cities.find((c) => c.id === valueId) || null,
    [cities, valueId]
  );

  const refDate = useMemo(() => {
    const parsed = departureDate ? new Date(`${departureDate}T12:00:00Z`) : new Date();
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [departureDate]);

  const offsetLabel = useMemo(() => {
    if (!selectedCity) return '';
    const mins = getTimeZoneOffsetMinutes(selectedCity.timeZone, refDate);
    return `${selectedCity.timeZone} (${formatUtcOffset(mins)})`;
  }, [selectedCity, refDate]);

  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.nameKa.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.countryKa.toLowerCase().includes(q) ||
        c.timeZone.toLowerCase().includes(q)
    );
  }, [cities, query]);

  useEffect(() => {
    if (autoFocusTrigger && triggerRef.current) {
      triggerRef.current.focus();
      setOpen(true);
    }
  }, [autoFocusTrigger]);

  useEffect(() => {
    if (open) {
      setHighlightIndex(0);
      setTimeout(() => searchInputRef.current?.focus(), 15);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSelect = (city: City) => {
    onChange(city.id);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIndex((i) => Math.min(filteredCities.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && filteredCities[highlightIndex]) {
      e.preventDefault();
      handleSelect(filteredCities[highlightIndex]);
    }
  };

  const cityDisplayName = (city: City) => (lang === 'ka' ? city.nameKa : city.name);
  const countryDisplayName = (city: City) => (lang === 'ka' ? city.countryKa : city.country);

  return (
    <div ref={containerRef} className="relative flex flex-col gap-2" onKeyDown={handleKeyDown}>
      <label htmlFor={selectId} className="text-[13px] font-semibold text-[#1F2A44]">
        {label}
      </label>

      <button
        ref={triggerRef}
        id={selectId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full min-h-[52px] px-3.5 py-2 rounded-[18px] bg-[#F4EDE3] text-left flex items-center justify-between gap-2 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dest-accent)]/30 focus-visible:bg-[#FFFDF9] ${
          hasError
            ? 'bg-[#FEF4F4] ring-2 ring-[#C94A4A]/50'
            : open
              ? 'bg-[#FFFDF9] ring-4 ring-[var(--dest-accent)]/25 shadow-[0_12px_28px_-14px_rgba(31,42,68,0.16)]'
              : 'hover:bg-[#EDE4D8]'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {icon && (
            <span className="text-[#55627D] shrink-0 flex items-center pl-0.5" aria-hidden="true">
              {icon}
            </span>
          )}
          <AnimatePresence mode="wait">
            {selectedCity ? (
              <motion.span
                key={selectedCity.id}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 2 }}
                animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                transition={{ duration: DURATION.micro, ease: EASE_DAWN }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFFDF9] shadow-[0_2px_8px_-2px_rgba(31,42,68,0.1)] text-sm font-semibold text-[#1F2A44] truncate"
              >
                <span className="truncate">{cityDisplayName(selectedCity)}</span>
                <span className="text-xs font-medium text-[#55627D] shrink-0">
                  ({selectedCity.code})
                </span>
              </motion.span>
            ) : (
              <span className="text-sm font-medium text-[#7B869E] truncate">
                {searchPlaceholder}
              </span>
            )}
          </AnimatePresence>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#55627D] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {selectedCity && (
        <p className="text-xs text-[#55627D] tabular-nums pl-1">{offsetLabel}</p>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: DURATION.micro, ease: EASE_DAWN }}
            className="absolute left-0 right-0 top-[82px] z-40 rounded-[22px] bg-[#FFFDF9] shadow-[0_24px_54px_-14px_rgba(31,42,68,0.22),0_4px_16px_-4px_rgba(31,42,68,0.06)] overflow-hidden"
            role="dialog"
            aria-label={label}
          >
            <div className="p-2.5 border-b border-[#1F2A44]/[0.05]">
              <div className="flex items-center gap-2 rounded-[14px] bg-[#F4EDE3] px-3 min-h-[44px] focus-within:ring-2 focus-within:ring-[#E8A24A]/40 focus-within:bg-white transition-all">
                <Search className="w-4 h-4 text-[#55627D] shrink-0" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setHighlightIndex(0);
                  }}
                  placeholder={searchPlaceholder}
                  className="w-full bg-transparent text-sm text-[#1F2A44] placeholder:text-[#7B869E] focus:outline-none"
                />
              </div>
            </div>

            <ul
              role="listbox"
              className="max-h-64 overflow-y-auto py-1.5 dawn-scroll"
              aria-label={label}
            >
              {filteredCities.length === 0 ? (
                <li className="px-4 py-3 text-sm text-[#55627D]">{emptyLabel}</li>
              ) : (
                filteredCities.map((city, idx) => {
                  const isSelected = city.id === valueId;
                  const isHighlighted = idx === highlightIndex;
                  const tzMins = getTimeZoneOffsetMinutes(city.timeZone, refDate);
                  return (
                    <motion.li
                      key={city.id}
                      role="option"
                      aria-selected={isSelected}
                      initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: DURATION.micro,
                        delay: reducedMotion ? 0 : Math.min(idx, 10) * 0.015,
                        ease: EASE_DAWN,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelect(city)}
                        onMouseEnter={() => setHighlightIndex(idx)}
                        className={`w-full px-4 py-2.5 min-h-[44px] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                          isHighlighted ? 'bg-[var(--dest-accent-soft)]/60' : 'hover:bg-[#FBF6EF]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#1F2A44] truncate">
                            {cityDisplayName(city)}{' '}
                            <span className="font-medium text-[#55627D]">({city.code})</span>
                          </div>
                          <div className="text-xs text-[#55627D] truncate tabular-nums">
                            {countryDisplayName(city)} · {formatUtcOffset(tzMins)}
                          </div>
                        </div>
                        {isSelected && (
                          <Check className="w-4 h-4 text-[#C67B1B] shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    </motion.li>
                  );
                })
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
