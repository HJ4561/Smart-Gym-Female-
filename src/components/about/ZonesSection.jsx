// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Container from '../ui/Container';
import FilterChip from '../ui/FilterChip';
import SectionTag from '../ui/SectionTag';
import HighlightedText from '../ui/HighlightedText';
import ZoneCard from './ZoneCard';
import FacilityCard from './FacilityCard';
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
// Import the data hook and the page content.
import { useFacilities } from '../../hooks/useFacilities';
import { facilitiesZones } from '../../data/facilities';
import { t as tr } from '../../i18n/translate';

// Grid of studio facilities. The facilities of the website collection are shown when there are any;
// otherwise the curated zones of the studio are shown and can be filtered by category.
export default function ZonesSection() {
  // Load the facilities published by the backend, already shaped for the cards.
  const { data: facilities, loading } = useFacilities();
  // Use the live list only when the backend returned at least one facility.
  const showLive = Boolean(facilities?.length);
  // Track the selected category filter of the curated zones.
  const [filter, setFilter] = useState('all');
  // Keep only the zones that match the selected filter.
  const zones = facilitiesZones.items.filter((zone) => filter === 'all' || zone.category === filter);

  // Render the heading, the filter chips and the cards.
  return (
    <section data-guide="zones" aria-labelledby="zones-title" className="py-8 md:py-10">
      <Container>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="flex max-w-xl flex-col items-start gap-2">
            <Reveal from="left">
              <SectionTag icon={facilitiesZones.tagIcon}>{facilitiesZones.tag}</SectionTag>
            </Reveal>
            <Reveal
              as="h2"
              from="left"
              delay={0.1}
              id="zones-title"
              className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl"
            >
              <HighlightedText
                text={showLive ? facilitiesZones.liveTitle : facilitiesZones.title}
                highlight={showLive ? facilitiesZones.liveHighlight : facilitiesZones.highlight}
              />
            </Reveal>
          </div>
          {/* The category filter only applies to the curated zones. */}
          {!showLive && (
            <Reveal from="right" delay={0.15} role="group" aria-label={tr("Filter zones")} className="flex flex-wrap gap-1.5">
              {facilitiesZones.filters.map((item) => (
                <FilterChip key={item.id} active={filter === item.id} onClick={() => setFilter(item.id)}>
                  {item.label}
                </FilterChip>
              ))}
            </Reveal>
          )}
        </div>
        {/* Live region so screen readers hear when the list changes. */}
        <AsyncState loading={loading} loadingLabel={facilitiesZones.loading}>
          <div aria-live="polite" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {showLive
              ? facilities.map((facility, index) => (
                  <Reveal key={facility.id} from="gather" delay={(index % 4) * 0.1} className="grid">
                    <FacilityCard facility={facility} />
                  </Reveal>
                ))
              : zones.map((zone, index) => (
                  <Reveal key={zone.id} from="gather" delay={(index % 4) * 0.1} className="grid">
                    <ZoneCard zone={zone} />
                  </Reveal>
                ))}
          </div>
        </AsyncState>
      </Container>
    </section>
  );
}
