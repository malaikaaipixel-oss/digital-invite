import { z } from 'zod';

export const eventSchema = z.object({
  event_type: z.enum(['birthday', 'wedding']),
  title: z.string().min(1, 'Title is required').max(50, 'Title must be 50 characters or fewer'),
  message: z.string().max(280, 'Message must be 280 characters or fewer').default(''),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  venue: z.string().min(1, 'Venue is required').max(80, 'Venue must be 80 characters or fewer'),
  template_id: z.string().min(1, 'Template is required'),
  card_palette: z.enum(['light', 'dark']),
});

export type EventInput = z.infer<typeof eventSchema>;

export const subEventSchema = z.object({
  title: z.string().min(1, 'Title is required').max(50, 'Title must be 50 characters or fewer'),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  venue: z.string().min(1, 'Venue is required').max(80, 'Venue must be 80 characters or fewer'),
});

export type SubEventInput = z.infer<typeof subEventSchema>;

export const guestSchema = z.object({
  name: z.string().min(1, 'Name is required').max(40, 'Name must be 40 characters or fewer'),
  contact: z.string().min(1, 'Contact is required').email('Please enter a valid email address'),
  contact_type: z.enum(['email', 'phone']).default('email'),
});

export type GuestInput = z.infer<typeof guestSchema>;

export const rsvpSchema = z.object({
  status: z.enum(['yes', 'no']),
});

export type RsvpInput = z.infer<typeof rsvpSchema>;

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  full_name: z.string().min(1, 'Full name is required').max(40, 'Name must be 40 characters or fewer'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
