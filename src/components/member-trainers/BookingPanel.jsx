// Import React helpers.
import { useMemo, useState } from "react";
// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Spinner from "../ui/Spinner";
import FormAlert from "../ui/FormAlert";
import PanelCard from "../member-shared/PanelCard";
import DayPicker from "./DayPicker";
import SlotPicker from "./SlotPicker";
import CoachSessionsList from "./CoachSessionsList";
import BookingConfirmation from "./BookingConfirmation";
// Import hooks, texts and helpers.
import { useTrainerSlots } from "../../hooks/useTrainerSlots";
import { useTrainerBooking } from "../../hooks/useTrainerBooking";
import { useTrainerSessions } from "../../hooks/useTrainerSessions";
import { trainerDetailText } from "../../data/member/trainerDetail";
import {
  addDaysToDateText,
  getGymDateText,
} from "../../utils/formatSessionTime";
import { formatMoney } from "../../utils/formatMoney";
import { weekdayNames } from "../../utils/buildTrainerModel";
import { cn } from "../../utils/cn";
import { t as tr } from '../../i18n/translate';

// Number of days ahead that a slot can be booked.
const BOOKING_WINDOW_DAYS = 60;
// Number of days offered as chips; the date field reaches the rest of the window.
const DAY_CHIPS = 14;
// Length of a session in minutes while the slots have not told otherwise.
const DEFAULT_MINUTES = 60;

// Booking panel of the coach page: price, day chips, free slots, the focus and the note, the reservation and the sessions of the member with this coach. A coach who takes no clients shows a notice instead of the form.
export default function BookingPanel({ trainer }) {
  // Read the texts and icons of the panel.
  const {
    bookingEyebrow,
    bookingTitle,
    bookingIcon: BookingIcon,
    dayLabel,
    dayGroupLabel,
    otherDateLabel,
    timeLabel,
    slotsTitle,
    slotsLoading,
    noSlots,
    worksOn,
    priceCurrency,
    priceMinutes,
    gymTimeNote,
    focusLabel,
    focusPlaceholder,
    notesLabel,
    notesPlaceholder,
    pickLabel,
    reserveLabel,
    reservingLabel,
    cancellationNote,
    slotsError,
    retryLabel,
    notAcceptingNotice,
    noticeIcon: NoticeIcon,
  } = trainerDetailText;
  // Word shown instead of a price while the session is free.
  const { freeLabel } = trainerDetailText.stats.rate;
  // Today in gym time and the chosen date.
  const [today] = useState(() => getGymDateText());
  const [date, setDate] = useState(today);
  // The days that are offered as chips.
  const days = useMemo(
    () =>
      Array.from({ length: DAY_CHIPS }, (_, index) =>
        addDaysToDateText(today, index),
      ),
    [today],
  );
  // The sessions of the member; a new reservation loads them again.
  const sessions = useTrainerSessions({ historyLimit: Infinity });
  // Free slots of the chosen date and the booking form.
  // A coach who takes no clients has no bookable slots, so an empty date keeps the request from being sent.
  const slots = useTrainerSlots(trainer.id, trainer.accepting ? date : "");
  const booking = useTrainerBooking({
    trainerId: trainer.id,
    onConflict: slots.reload,
    onBooked: sessions.reload,
  });
  const { register, formState, watch, setValue } = booking.form;
  const { errors } = formState;
  const focusValue = watch("focusArea") ?? "";
  // The sessions with this coach, newest first.
  const coachSessions = useMemo(
    () =>
      [...sessions.upcoming, ...sessions.history]
        .filter((session) => String(session.trainerId) === String(trainer.id))
        .sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt)),
    [sessions.upcoming, sessions.history, trainer.id],
  );
  // The price and the length that the panel shows: the answer of the slots when it is there, otherwise the figures of the coach.
  const price = slots.data ? slots.data.price : trainer.rate;
  const minutes = slots.data ? slots.data.minutes : DEFAULT_MINUTES;

  // Change the date; a slot of the old date no longer applies.
  const handleDateChange = (value) => {
    if (!value) return;
    setDate(value);
    booking.setSlot(null);
  };

  // Choose a specialty as the focus of the session; choosing it again clears the focus.
  const handleFocusPick = (specialty) => {
    setValue("focusArea", focusValue === specialty ? "" : specialty, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  // Start again after a reservation, with fresh slots because the reserved one is no longer free.
  const handleReset = () => {
    booking.reset();
    slots.reload();
  };

  // A coach who takes no clients cannot be booked.
  if (!trainer.accepting) {
    return (
      <Reveal from="right" distance={50} duration={0.7}>
        <PanelCard id="booking" className="flex flex-col gap-3">
          <div className="flex items-start gap-2">
            <NoticeIcon
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-gold-dark"
            />
            <p className="text-[11px] leading-relaxed text-muted sm:text-xs">
              {notAcceptingNotice}
            </p>
          </div>
          <CoachSessionsList sessions={coachSessions} />
        </PanelCard>
      </Reveal>
    );
  }

  // Render the heading and either the confirmation or the form.
  return (
    <Reveal from="right" distance={50} duration={0.7}>
      <PanelCard id="booking" className="flex scroll-mt-20 flex-col gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            {bookingEyebrow}
          </p>
          <h2 className="flex items-center gap-2 text-lg font-extrabold leading-tight">
            <BookingIcon aria-hidden="true" className="size-5 text-gold" />
            {bookingTitle}
          </h2>
          <p className="mt-1 text-sm font-extrabold">
            {price > 0 ? `${priceCurrency} ${formatMoney(price)}` : freeLabel}
            <span className="ml-1 text-[11px] font-normal text-muted">
              {priceMinutes(minutes)}
            </span>
          </p>
        </div>

        {booking.booked ? (
          <BookingConfirmation session={booking.booked} onReset={handleReset} />
        ) : (
          <form
            onSubmit={booking.onSubmit}
            noValidate
            className="flex flex-col gap-2.5"
          >
            {/* Day chips and the date field for the days beyond the chips. */}
            <div className="flex flex-col gap-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                {dayLabel}
              </p>
              <DayPicker
                days={days}
                value={date}
                onChange={handleDateChange}
                workingWeekdays={trainer.weekdays}
                label={dayGroupLabel}
              />
              <Input
                id="booking-date" rule={{ kind: 'date', min: today, max: addDaysToDateText(today, BOOKING_WINDOW_DAYS), minMessage: tr('A date in the past cannot be booked.'), maxMessage: tr('This date is too far ahead to book.') }}
                type="date"
                label={otherDateLabel}
                value={date}
                min={today}
                max={addDaysToDateText(today, BOOKING_WINDOW_DAYS)}
                onChange={(event) => handleDateChange(event.target.value)}
              />
            </div>

            {/* The slots of the chosen date: loading, failure, empty or the picker. */}
            <div className="flex flex-col gap-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                {timeLabel}{" "}
                <span className="font-normal normal-case tracking-normal">
                  ({gymTimeNote})
                </span>
              </p>
              {slots.loading && (
                <p className="flex items-center gap-2 text-[11px] text-muted">
                  <Spinner className="size-4 text-gold" />
                  {slotsLoading}
                </p>
              )}
              {slots.error && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-[11px] text-red-700"
                >
                  <span>{slotsError}</span>
                  <Button
                    type="button"
                    variant="soft"
                    size="xs"
                    onClick={slots.reload}
                  >
                    {retryLabel}
                  </Button>
                </div>
              )}
              {slots.data && slots.data.slots.length === 0 && (
                <p className="rounded-xl bg-alabaster p-2.5 text-[11px] text-muted">
                  {noSlots}
                  {slots.data.weekdays.length > 0 &&
                    ` ${worksOn(trainer.name, weekdayNames(slots.data.weekdays))}`}
                </p>
              )}
              {slots.data && slots.data.slots.length > 0 && (
                <SlotPicker
                  slots={slots.data.slots}
                  value={booking.slot}
                  onChange={booking.setSlot}
                  label={slotsTitle}
                />
              )}
            </div>

            {/* The focus of the session: the field and one quick pick per specialty of the coach. */}
            <div className="flex flex-col gap-1.5">
              <Input
                id="booking-focus"
                rule={{ kind: "text", maxLength: 60 }}
                label={focusLabel}
                optional
                placeholder={focusPlaceholder}
                error={errors.focusArea?.message}
                {...register("focusArea")}
              />
              {trainer.specialties.length > 0 && (
                <div
                  role="group"
                  aria-label={focusLabel}
                  className="flex flex-wrap gap-1"
                >
                  {trainer.specialties.map((specialty) => (
                    <button
                      key={specialty}
                      type="button"
                      aria-pressed={focusValue === specialty}
                      onClick={() => handleFocusPick(specialty)}
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide transition-colors",
                        focusValue === specialty
                          ? "bg-gold text-charcoal"
                          : "bg-gold-soft text-charcoal/80 hover:bg-gold/60",
                      )}
                    >
                      {specialty}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Textarea
              id="booking-notes"
              rule={{ kind: "multiline", maxLength: 300 }}
              label={notesLabel}
              optional
              placeholder={notesPlaceholder}
              error={errors.notes?.message}
              {...register("notes")}
            />
            <Button
              type="submit"
              size="sm"
              disabled={booking.submitting || !booking.slot}
              className="w-full"
            >
              {booking.submitting
                ? reservingLabel
                : booking.slot
                  ? reserveLabel
                  : pickLabel}
            </Button>
            <FormAlert
              status={booking.errorMessage ? "error" : "idle"}
              message={booking.errorMessage}
            />
            <p className="text-[11px] leading-relaxed text-muted">
              {cancellationNote}
            </p>
          </form>
        )}

        <CoachSessionsList sessions={coachSessions} />
      </PanelCard>
    </Reveal>
  );
}
