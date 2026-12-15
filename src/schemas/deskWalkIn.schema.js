// Import the details schema of the public signup, whose rules the front desk repeats.
import { joinDetailsSchema } from './join.schema';

// Validation rules of the walk-in details: the same fields as the public signup without the password and the referral code, because the member receives a temporary password by email.
// The phone number keeps the Saudi mobile rule of the signup.
export const deskWalkInSchema = joinDetailsSchema.omit({ password: true, referralCode: true });
