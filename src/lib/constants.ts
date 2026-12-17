export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? 'LifeFlow';
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api').replace(/\/$/, '');
export const API_ORIGIN = new URL(API_URL).origin;
export const TOKEN_KEY = 'lifeflow_token';

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
export const DONATION_STATUSES = ['pending', 'inprogress', 'done', 'canceled'] as const;
export const PAGE_SIZE = 8;
