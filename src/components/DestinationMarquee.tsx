import React from 'react';
import { useReducedMotion } from 'motion/react';
import { DESTINATION_VISUALS, DestinationVisual } from '../lib/destinations';
import { Language } from '../types';

export interface DestinationMarqueeProps {
  lang: Language;
  heading: string;
  subheading: string;
  paused?: boolean;
  onSelectDestination: (cityId: string) => void;
}

export const DestinationMarquee: React.FC<DestinationMarqueeProps> = ({
  lang,
  heading,
  subheading,
  paused = false,
  onSelectDestination,
}) => {
  const reducedMotion = useReducedMotion();

  const rowOne = DESTINATION_VISUALS.slice(0, 5);
  const rowTwo = DESTINATION_VISUALS.slice(5, 10);

  const renderCard = (item: DestinationVisual, keySuffix: string) => {
    const cityLabel = lang === 'ka' ? item.cityNameKa : item.cityName;

    return (
      <button
        key={`${item.cityId}-${keySuffix}`}
        type="button"
        onClick={() => onSelectDestination(item.cityId)}
        className="group relative w-[160px] h-[200px] rounded-[24px] overflow-hidden shrink-0 text-left shadow-[0_14px_32px_-14px_rgba(31,42,68,0.2)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E8A24A]/45"
      >
        <img
          src={item.photo}
          alt={`${item.cityName} at sunrise`}
          width={160}
          height={200}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#141D31]/80 via-[#141D31]/20 to-transparent"
        />
        <div className="absolute inset-x-3.5 bottom-3.5">
          <span className="inline-block text-[10px] font-semibold tracking-wider text-white/80 uppercase">
            {item.code}
          </span>
          <p className="font-display text-[17px] font-normal text-white leading-tight mt-0.5">
            {cityLabel}
          </p>
        </div>
      </button>
    );
  };

  return (
    <section aria-label={heading} className="mt-10 sm:mt-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
        <div>
          <h2 className="font-display type-subhead text-[#1F2A44]">{heading}</h2>
          <p className="text-sm text-[#55627D] mt-1">{subheading}</p>
        </div>
      </div>

      {reducedMotion ? (
        <div className="mt-6 flex flex-col gap-4">
          <div className="flex gap-4 overflow-x-auto pb-2 dawn-scroll">
            {DESTINATION_VISUALS.map((item) => renderCard(item, 'static'))}
          </div>
        </div>
      ) : (
        <div
          className={`mt-6 flex flex-col gap-4 marquee-mask overflow-hidden py-2 ${
            paused ? 'marquee-paused' : ''
          }`}
        >
          {/* Row 1: moves gently left */}
          <div className="marquee-row">
            <div className="marquee-track marquee-track-left">
              {rowOne.map((item) => renderCard(item, 'r1-a'))}
              {rowOne.map((item) => renderCard(item, 'r1-b'))}
              {rowOne.map((item) => renderCard(item, 'r1-c'))}
            </div>
          </div>

          {/* Row 2: moves gently right */}
          <div className="marquee-row">
            <div className="marquee-track marquee-track-right">
              {rowTwo.map((item) => renderCard(item, 'r2-a'))}
              {rowTwo.map((item) => renderCard(item, 'r2-b'))}
              {rowTwo.map((item) => renderCard(item, 'r2-c'))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
