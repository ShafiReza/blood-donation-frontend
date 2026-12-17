import { z } from 'zod';
import { BLOOD_GROUPS } from '@/lib/constants';
import { isValidLocation } from '@/lib/bd-locations';

const bloodGroup = z.enum(BLOOD_GROUPS, { errorMap: () => ({ message: 'Select a blood group' }) });

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().trim().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
    confirmPassword: z.string(),
    bloodGroup,
    district: z.string().min(1, 'Select your district'),
    upazila: z.string().min(1, 'Select your upazila'),
  })
  .refine((v) => v.password === v.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  bloodGroup,
  district: z.string().min(1, 'Select your district'),
  upazila: z.string().min(1, 'Select your upazila'),
});

export const donationSchema = z
  .object({
    recipientName: z.string().trim().min(2, 'Enter the recipient name').max(100),
    recipientDistrict: z.string().min(1, 'Select a district'),
    recipientUpazila: z.string().min(1, 'Select an upazila'),
    hospitalName: z.string().trim().min(2, 'Enter the hospital name').max(150),
    fullAddress: z.string().trim().min(5, 'Enter the full address').max(300),
    bloodGroup,
    donationDate: z.string().min(1, 'Choose a date'),
    donationTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Choose a time'),
    requestMessage: z.string().trim().min(10, 'Tell donors why blood is needed (at least 10 characters)').max(1000),
  })
  .refine((v) => !v.recipientDistrict || !v.recipientUpazila || isValidLocation(v.recipientDistrict, v.recipientUpazila), {
    message: 'Upazila does not belong to this district',
    path: ['recipientUpazila'],
  });

export const fundSchema = z.object({
  amount: z.coerce.number({ invalid_type_error: 'Enter an amount' }).min(1, 'Minimum amount is 1').max(100000, 'Maximum amount is 100,000'),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name'),
  email: z.string().trim().email('Enter a valid email address'),
  subject: z.string().trim().min(3, 'Enter a subject'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
export type DonationValues = z.infer<typeof donationSchema>;
export type FundValues = z.infer<typeof fundSchema>;
export type ContactValues = z.infer<typeof contactSchema>;
