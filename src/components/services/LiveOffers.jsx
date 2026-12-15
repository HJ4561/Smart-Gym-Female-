// What the gym really offers, straight from the backend: published courses, coaches who take 1-on-1 clients
// and nutritionists who take new clients. It replaces the old fixed "programs" list (the male website shows the same).
import { useMemo, useState } from 'react';
import { MdStar, MdSchool, MdRestaurant, MdSportsGymnastics } from 'react-icons/md';
import Container from '../ui/Container';
import SectionHeading from '../shared/SectionHeading';
import FilterChip from '../ui/FilterChip';
import SmartImage from '../ui/SmartImage';
import Button from '../ui/Button';
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import { useApiResource } from '../../hooks/useApiResource';
import { apiGet } from '../../api/httpClient';
import { servicesPrograms } from '../../data/services';
import { buildJoinPath } from '../../constants/routes';
import { t as tr } from '../../i18n/translate';

// One request per list; a list that fails comes back empty so the others still show.
async function fetchOffers({ signal } = {}) {
  const safe = (path, query) => apiGet(path, { query, signal }).then((v) => (Array.isArray(v) ? v : []), (e) => {
    if (e?.name === 'AbortError') throw e;
    return [];
  });
  const [courses, trainers, nutritionists] = await Promise.all([
    safe('/public/courses/'),
    safe('/public/trainers/'),
    safe('/nutrition/nutritionists/', { accepting: 'true' }),
  ]);
  return { courses, trainers, nutritionists };
}

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'course', label: 'Courses' },
  { id: 'coaching', label: '1-on-1 coaching' },
  { id: 'nutrition', label: 'Nutrition' },
];

const KIND_ICON = { course: MdSchool, coaching: MdSportsGymnastics, nutrition: MdRestaurant };
const sar = (n) => `SAR ${Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
const fallbackImage = (i) => servicesPrograms.items[i % servicesPrograms.items.length]?.image;

// Real rating from approved reviews, or "New" when nobody has reviewed yet.
function RatingLine({ rating, reviews }) {
  const value = Number(rating);
  if (!(value > 0) || !(Number(reviews) > 0)) return <span className="text-[11px] font-semibold text-muted">{tr("New")}</span>;
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-bold" aria-label={`${value.toFixed(1)} out of 5 from ${reviews} reviews`}>
      <MdStar aria-hidden="true" className="size-3.5 text-gold" />
      {value.toFixed(1)} <span className="font-medium text-muted">({reviews})</span>
    </span>
  );
}

export default function LiveOffers() {
  const { data, loading, error, reload } = useApiResource(fetchOffers);
  const [filter, setFilter] = useState('all');

  const offers = useMemo(() => {
    if (!data) return [];
    const courses = data.courses.map((c, i) => ({
      id: `c${c.id}`, kind: 'course', badge: c.category || 'Course',
      title: c.title, by: c.trainer_name ? `with ${c.trainer_name}` : '',
      text: c.subtitle || c.description || '',
      meta: [c.duration_weeks ? tr(`${c.duration_weeks} weeks`) : null, c.level ? c.level.replace('_', ' ') : null].filter(Boolean).join(' · '),
      price: Number(c.price) > 0 ? sar(c.price) : tr('Free with membership'),
      rating: c.rating, reviews: c.total_reviews,
      image: c.cover_image_url || fallbackImage(i),
    }));
    const coaches = data.trainers.filter((t) => t.offers_1on1 !== false && t.is_accepting_clients !== false).map((t, i) => ({
      id: `t${t.id}`, kind: 'coaching', badge: '1-on-1 coaching',
      title: t.user?.full_name || 'Coach', by: t.title || '',
      text: t.bio || (t.specialties || []).join(' · '),
      meta: (t.specialties || []).slice(0, 3).join(' · '),
      price: Number(t.hourly_rate) > 0 ? `${sar(t.hourly_rate)} / session` : tr('Free sessions'),
      rating: t.rating, reviews: t.total_reviews,
      image: t.photo_url || fallbackImage(i + 2),
    }));
    const nutrition = data.nutritionists.map((n, i) => ({
      id: `n${n.id}`, kind: 'nutrition', badge: tr('Nutrition plan'),
      title: n.user?.full_name || 'Nutritionist', by: n.title || '',
      text: n.bio || (n.specialties || []).join(' · '),
      meta: (n.specialties || []).slice(0, 3).join(' · '),
      price: Number(n.hourly_rate) > 0 ? tr(`${sar(n.hourly_rate)} plan fee`) : 'Included',
      rating: n.rating, reviews: n.total_reviews,
      image: n.photo_url || fallbackImage(i + 4),
    }));
    return [...courses, ...coaches, ...nutrition];
  }, [data]);

  const counts = useMemo(() => offers.reduce((acc, o) => ({ ...acc, [o.kind]: (acc[o.kind] || 0) + 1 }), {}), [offers]);
  const shown = filter === 'all' ? offers : offers.filter((o) => o.kind === filter);

  return (
    <section id="offers" data-guide="programs" aria-labelledby="offers-title" className="py-8 md:py-10">
      <Container>
        <SectionHeading
          id="offers-title"
          tag={tr("Courses, coaching & nutrition")}
          title={tr("Everything you can join today.")}
          highlight={tr("join today.")}
          subtitle={tr("Live from our gym: the courses our coaches teach, 1-on-1 coaching and personal nutrition plans. Join to book any of them from your member portal.")}
          className="mb-4"
        />
        <AsyncState loading={loading} error={error} onRetry={reload} loadingLabel={tr("Loading what we offer…")}
          empty={!loading && !error && offers.length === 0} emptyMessage={tr("New courses, coaches and nutritionists are on their way — check back soon.")}>
          <div role="toolbar" aria-label={tr("Filter offers")} className="scrollbar-none mb-4 flex gap-2 overflow-x-auto pb-1">
            {FILTERS.filter((f) => f.id === 'all' || counts[f.id]).map((f) => (
              <FilterChip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label} ({f.id === 'all' ? offers.length : counts[f.id]})
              </FilterChip>
            ))}
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((o, i) => {
              const Icon = KIND_ICON[o.kind];
              return (
                <li key={o.id}>
                  <Reveal from="up" distance={24} duration={0.5} delay={Math.min(i, 6) * 0.05} className="h-full">
                    <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-card">
                      <div className="relative aspect-[4/3] bg-alabaster">
                        <SmartImage src={o.image} alt={o.title} className="absolute inset-0 size-full object-cover" />
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-2xl bg-white/90 px-2 py-0.5 text-[10px] font-bold capitalize text-charcoal">
                          <Icon aria-hidden="true" className="size-3.5 text-gold-dark" />{o.badge}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col gap-1.5 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-extrabold leading-tight">{o.title}</h3>
                          <RatingLine rating={o.rating} reviews={o.reviews} />
                        </div>
                        {o.by && <p className="text-[11px] font-semibold text-gold-dark">{o.by}</p>}
                        {o.text && <p className="line-clamp-3 text-xs leading-relaxed text-muted">{o.text}</p>}
                        {o.meta && <p className="text-[11px] capitalize text-muted">{o.meta}</p>}
                        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                          <span className="text-xs font-extrabold">{o.price}</span>
                          <Button to={buildJoinPath()} size="sm">{tr("Join to book")}</Button>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </AsyncState>
      </Container>
    </section>
  );
}
