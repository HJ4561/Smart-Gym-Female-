// Import React helpers.
import { useEffect } from "react";
// Import form tooling.
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
// Import icons.
import {
  MdBadge,
  MdPerson,
  MdMail,
  MdCall,
  MdCake,
  MdWc,
  MdHome,
  MdLock,
  MdArrowForward,
} from "react-icons/md";
// Import shared pieces.
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import ReferralField from "./ReferralField";
// Import the validation schema and the content.
import { joinDetailsSchema } from "../../schemas/join.schema";
import { detailsStep, genderOptions, formFieldOfApiField } from "../../data/join";
import { t as tr } from '../../i18n/translate';

// Blank values of the form.
const EMPTY_VALUES = {
  iqamaNumber: "",
  fullName: "",
  email: "",
  phone: "",
  age: "",
  gender: "female",
  address: "",
  referralCode: "",
  password: "",
};

// First step of the signup: personal details, the optional referral code and the password that becomes the member login.
// "checkReferralOnOpen" asks for one automatic check of a referral code that is already in the field when the step opens.
export default function DetailsStep({ initialValues, serverErrors, checkReferralOnOpen, onNext }) {
  // Create the form with zod validation; values entered earlier are restored when the member comes back.
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(joinDetailsSchema),
    mode: "onTouched",
    defaultValues: { ...EMPTY_VALUES, ...initialValues },
  });

  // Show the messages the backend returned for the fields of this step, for example a weak password.
  useEffect(() => {
    Object.entries(serverErrors.fields).forEach(([apiField, messages]) => {
      const field = formFieldOfApiField[apiField];
      if (field) setError(field, { type: "server", message: [].concat(messages).join(" ") });
    });
  }, [serverErrors, setError]);

  // Render the heading and the form.
  return (
    <div>
      <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">{detailsStep.title}</h2>
      <p className="mt-0.5 text-xs text-muted">{detailsStep.description}</p>

      <form onSubmit={handleSubmit(onNext)} noValidate className="mt-3 flex flex-col gap-2.5">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Input
            id="join-iqama"
            rule="iqama"
            label={tr("Iqama Number")}
            icon={MdBadge}
            inputMode="numeric"
            maxLength={10}
            placeholder={tr("2XXXXXXXXX")}
            error={errors.iqamaNumber?.message}
            {...register("iqamaNumber")}
          />
          <Input
            id="join-fullName"
            rule="personName"
            label={tr("Full Name")}
            icon={MdPerson}
            autoComplete="name"
            placeholder={tr("e.g., Ayesha Khan")}
            error={errors.fullName?.message}
            {...register("fullName")}
          />
          <Input
            id="join-email"
            rule="email"
            label={tr("Email Address")}
            icon={MdMail}
            type="email"
            autoComplete="email"
            placeholder={tr("ayesha@example.com")}
            error={errors.email?.message}
            {...register("email")}
          />
          <Input
            id="join-phone"
            rule="saudiPhone"
            label={tr("Phone Number")}
            icon={MdCall}
            type="tel"
            autoComplete="tel"
            placeholder={tr("05X XXX XXXX")}
            error={errors.phone?.message}
            {...register("phone")}
          />
          <Input
            id="join-age"
            rule={{ kind: "integer", maxLength: 3, min: 1, max: 120 }}
            label={tr("Age")}
            icon={MdCake}
            inputMode="numeric"
            maxLength={3}
            placeholder="e.g., 28"
            error={errors.age?.message}
            {...register("age")}
          />
          <Select
            id="join-gender"
            label={tr("Gender")}
            icon={MdWc}
            options={genderOptions}
            error={errors.gender?.message}
            {...register("gender")}
          />
        </div>
        <Input
          id="join-address"
          rule={{ kind: "text", maxLength: 150 }}
          label={tr("Address")}
          optional
          icon={MdHome}
          autoComplete="street-address"
          placeholder={tr("Street, district, city")}
          error={errors.address?.message}
          {...register("address")}
        />
        <ReferralField
          registration={register("referralCode")}
          value={watch("referralCode")}
          error={errors.referralCode?.message}
          checkOnOpen={checkReferralOnOpen}
        />
        <Input
          id="join-password"
          rule="newPassword"
          label={tr("Create a Password")}
          icon={MdLock}
          type="password"
          autoComplete="new-password"
          placeholder={tr("At least 8 characters")}
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" size="sm" className="w-full" icon={<MdArrowForward aria-hidden="true" />}>
          {detailsStep.submitLabel}
        </Button>
      </form>
    </div>
  );
}
