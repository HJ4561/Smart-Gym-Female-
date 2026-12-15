// Import React helpers.
import { useEffect, useRef } from "react";
// Import icons.
import { MdCardGiftcard } from "react-icons/md";
// Import shared pieces.
import Input from "../ui/Input";
import Button from "../ui/Button";
import FormAlert from "../ui/FormAlert";
// Import the check hook and the content.
import { useReferralCheck } from "../../hooks/useReferralCheck";
import { referralText } from "../../data/join";

// Optional referral code of the details step with an "Apply" button that asks the backend whether the code is valid.
// "registration" is the result of register() of the form, "value" is the current text of the field, "error" is the message of the form or the backend,
// and "checkOnOpen" asks for one automatic check when the step opens with a code that came from a referral link.
export default function ReferralField({ registration, value, error, checkOnOpen }) {
  // Result of the check and the actions that run or clear it.
  const { status, referrerName, message, check, reset } = useReferralCheck();
  // Remembers that the automatic check has run, so it never runs twice.
  const checkedOnOpenRef = useRef(false);

  // Run the automatic check once when the field opens with a code.
  useEffect(() => {
    if (!checkOnOpen || checkedOnOpenRef.current) return;
    checkedOnOpenRef.current = true;
    check(value);
  }, [checkOnOpen, check, value]);

  // Keep the form informed about every edit and clear the result of the previous check, which no longer matches the text.
  const { onChange, ...fieldProps } = registration;
  const handleChange = (event) => {
    onChange(event);
    reset();
  };

  // The result under the row exists once a check has finished: a success sentence for a valid code and the message otherwise.
  const hasResult = status === "valid" || status === "invalid" || status === "error";
  const resultText = status === "valid" ? (referrerName ? referralText.valid.replace("{name}", referrerName) : referralText.validWithoutName) : message;

  // Render the field and the button side by side from the small breakpoint, then the result.
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <Input
          id="join-referral"
          rule="referralCode"
          label={referralText.label}
          optional
          icon={MdCardGiftcard}
          autoComplete="off"
          placeholder={referralText.placeholder}
          error={error}
          className="sm:flex-1"
          {...fieldProps}
          onChange={handleChange}
        />
        <Button
          type="button"
          size="sm"
          variant="soft"
          className="sm:mt-5"
          disabled={status === "checking" || !value}
          onClick={() => check(value)}
        >
          {referralText.applyLabel}
        </Button>
      </div>
      <FormAlert status={status === "valid" ? "success" : "error"} message={hasResult ? resultText : ""} />
    </div>
  );
}
