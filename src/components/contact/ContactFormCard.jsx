// Import icons.
import {
  MdPerson,
  MdCall,
  MdMail,
  MdSupportAgent,
  MdArrowForward,
  MdLock,
} from "react-icons/md";
// Import shared pieces.
import SectionTag from "../ui/SectionTag";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Textarea from "../ui/Textarea";
import Button from "../ui/Button";
import Spinner from "../ui/Spinner";
import FormAlert from "../ui/FormAlert";
// Import the form logic hook, data and helpers.
import { useContactForm } from "../../hooks/useContactForm";
import { contactForm } from "../../data/contact";
import { cn } from "../../utils/cn";
import { t as tr } from '../../i18n/translate';

// Build the classes of a selectable chip, highlighting it when it is the active choice.
function chipClasses(isActive) {
  // Shared shape of every chip plus the colours of its active and idle states.
  return cn(
    "cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors focus-within:outline-2 focus-within:outline-gold",
    isActive
      ? "bg-gold text-charcoal"
      : "bg-gold-soft text-charcoal/80 hover:bg-gold/60",
  );
}

// Free-trial booking form; all logic lives in the useContactForm hook.
export default function ContactFormCard() {
  // Get the form instance, submit handler and result state.
  const { form, onSubmit, result, subtopicOptions } = useContactForm();
  // Read registration helpers and state from the form.
  const { register, watch, formState } = form;
  const { errors, isSubmitting } = formState;
  // Watch the selected department and time slot so the chips can show the active ones.
  const selectedTopic = watch("topic");
  const selectedTime = watch("preferredTime");

  // Render the heading and the form; the surrounding card is provided by the page.
  return (
    <div id="book-trial" className="min-w-0 p-1 sm:p-2">
      <SectionTag icon={contactForm.tagIcon}>{contactForm.tag}</SectionTag>
      <h2 className="mt-2 text-lg font-extrabold tracking-tight sm:text-xl">
        {contactForm.title}
      </h2>
      <p className="mt-0.5 text-xs text-muted">{contactForm.description}</p>

      <form
        onSubmit={onSubmit}
        noValidate
        className="mt-3 flex flex-col gap-2.5"
      >
        {/* Department rendered as selectable chips backed by radio inputs. */}
        <fieldset>
          <legend className="mb-1 text-[11px] font-semibold">
            {contactForm.topicLabel}
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {contactForm.topics.map((topic) => (
              <label
                key={topic.value}
                className={chipClasses(selectedTopic === topic.value)}
              >
                <input
                  type="radio"
                  value={topic.value}
                  className="sr-only"
                  {...register("topic")}
                />
                {topic.label}
              </label>
            ))}
          </div>
          {errors.topic && (
            <p
              role="alert"
              className="mt-1 text-[11px] font-medium text-red-600"
            >
              {errors.topic.message}
            </p>
          )}
        </fieldset>

        {/* Sub-topic list that always shows the options of the selected department. */}
        <Select
          id="subtopic"
          label={contactForm.subtopicLabel}
          icon={MdSupportAgent}
          options={subtopicOptions}
          error={errors.subtopic?.message}
          {...register("subtopic")}
        />

        <div className="grid gap-2.5 sm:grid-cols-2">
          <Input
            id="fullName"
            rule="personName"
            label={tr("Full Name")}
            icon={MdPerson}
            placeholder={tr("e.g., Ayesha Khan")}
            autoComplete="name"
            error={errors.fullName?.message}
            {...register("fullName")}
          />
          <Input
            id="phone"
            rule="phone"
            label={tr("Phone Number (WhatsApp)")}
            icon={MdCall}
            type="tel"
            placeholder="+966 50 123 4567"
            autoComplete="tel"
            error={errors.phone?.message}
            {...register("phone")}
          />
          <Input
            id="email"
            rule="email"
            label={tr("Email Address")}
            icon={MdMail}
            type="email"
            placeholder={tr("ayesha@example.com")}
            autoComplete="email"
            className="sm:col-span-2"
            error={errors.email?.message}
            {...register("email")}
          />
        </div>

        {/* Preferred time rendered as selectable chips backed by radio inputs. */}
        <fieldset>
          <legend className="mb-1 text-[11px] font-semibold">
            {tr("Preferred Time of Day")}
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {contactForm.times.map((time) => (
              <label
                key={time.value}
                className={chipClasses(selectedTime === time.value)}
              >
                <input
                  type="radio"
                  value={time.value}
                  className="sr-only"
                  {...register("preferredTime")}
                />
                {time.label}
              </label>
            ))}
          </div>
          {errors.preferredTime && (
            <p
              role="alert"
              className="mt-1 text-[11px] font-medium text-red-600"
            >
              {errors.preferredTime.message}
            </p>
          )}
        </fieldset>

        <Textarea
          id="message"
          label={tr("Special Requests or Fitness History")}
          optional
          placeholder={tr("Tell us about any specific preferences, prior injuries, or questions you may have...")}
          error={errors.message?.message}
          {...register("message")}
        />

        <Button
          type="submit"
          data-mascot="form-submit"
          disabled={isSubmitting}
          icon={
            isSubmitting ? <Spinner /> : <MdArrowForward aria-hidden="true" />
          }
          size="sm"
          className="w-full"
        >
          {contactForm.submitLabel}
        </Button>
        <FormAlert status={result.status} message={result.message} />
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
          <MdLock aria-hidden="true" className="size-3.5 shrink-0" />
          {contactForm.privacy}
        </p>
      </form>
    </div>
  );
}
