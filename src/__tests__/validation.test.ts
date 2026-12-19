// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { eventSchema, subEventSchema, guestSchema, rsvpSchema, loginSchema, registerSchema } from '@/lib/validation/schemas';

describe('eventSchema', () => {
  const valid = {
    event_type: 'birthday' as const,
    title: 'Birthday Party',
    message: 'Join us!',
    date: '2027-06-15',
    time: '18:00',
    venue: 'The Garden Terrace',
    template_id: 'birthday-confetti',
    card_palette: 'light' as const,
  };

  it('accepts valid birthday event', () => {
    expect(eventSchema.safeParse(valid).success).toBe(true);
  });

  it('accepts valid wedding event', () => {
    expect(eventSchema.safeParse({ ...valid, event_type: 'wedding', template_id: 'wedding-elegant' }).success).toBe(true);
  });

  it('rejects invalid event_type', () => {
    expect(eventSchema.safeParse({ ...valid, event_type: 'competition' }).success).toBe(false);
  });

  it('rejects empty title', () => {
    expect(eventSchema.safeParse({ ...valid, title: '' }).success).toBe(false);
  });

  it('rejects title > 50 chars', () => {
    expect(eventSchema.safeParse({ ...valid, title: 'a'.repeat(51) }).success).toBe(false);
  });

  it('accepts title at exactly 50 chars', () => {
    expect(eventSchema.safeParse({ ...valid, title: 'a'.repeat(50) }).success).toBe(true);
  });

  it('rejects message > 280 chars', () => {
    expect(eventSchema.safeParse({ ...valid, message: 'a'.repeat(281) }).success).toBe(false);
  });

  it('accepts empty message', () => {
    expect(eventSchema.safeParse({ ...valid, message: '' }).success).toBe(true);
  });

  it('rejects venue > 80 chars', () => {
    expect(eventSchema.safeParse({ ...valid, venue: 'a'.repeat(81) }).success).toBe(false);
  });

  it('rejects empty venue', () => {
    expect(eventSchema.safeParse({ ...valid, venue: '' }).success).toBe(false);
  });

  it('rejects empty date', () => {
    expect(eventSchema.safeParse({ ...valid, date: '' }).success).toBe(false);
  });

  it('rejects empty time', () => {
    expect(eventSchema.safeParse({ ...valid, time: '' }).success).toBe(false);
  });

  it('rejects invalid palette', () => {
    expect(eventSchema.safeParse({ ...valid, card_palette: 'neon' }).success).toBe(false);
  });

  it('rejects empty template_id', () => {
    expect(eventSchema.safeParse({ ...valid, template_id: '' }).success).toBe(false);
  });
});

describe('subEventSchema', () => {
  const valid = { title: 'Ceremony', date: '2027-06-15', time: '14:00', venue: 'Chapel' };

  it('accepts valid sub-event', () => {
    expect(subEventSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects empty title', () => {
    expect(subEventSchema.safeParse({ ...valid, title: '' }).success).toBe(false);
  });

  it('rejects title > 50 chars', () => {
    expect(subEventSchema.safeParse({ ...valid, title: 'x'.repeat(51) }).success).toBe(false);
  });

  it('rejects empty date', () => {
    expect(subEventSchema.safeParse({ ...valid, date: '' }).success).toBe(false);
  });

  it('rejects venue > 80 chars', () => {
    expect(subEventSchema.safeParse({ ...valid, venue: 'x'.repeat(81) }).success).toBe(false);
  });
});

describe('guestSchema', () => {
  const valid = { name: 'Alice Chen', contact: 'alice@example.com', contact_type: 'email' as const };

  it('accepts valid guest', () => {
    expect(guestSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects empty name', () => {
    expect(guestSchema.safeParse({ ...valid, name: '' }).success).toBe(false);
  });

  it('rejects name > 40 chars', () => {
    expect(guestSchema.safeParse({ ...valid, name: 'a'.repeat(41) }).success).toBe(false);
  });

  it('rejects invalid email', () => {
    expect(guestSchema.safeParse({ ...valid, contact: 'not-an-email' }).success).toBe(false);
  });

  it('rejects empty contact', () => {
    expect(guestSchema.safeParse({ ...valid, contact: '' }).success).toBe(false);
  });
});

describe('rsvpSchema', () => {
  it('accepts yes', () => {
    expect(rsvpSchema.safeParse({ status: 'yes' }).success).toBe(true);
  });

  it('accepts no', () => {
    expect(rsvpSchema.safeParse({ status: 'no' }).success).toBe(true);
  });

  it('rejects pending', () => {
    expect(rsvpSchema.safeParse({ status: 'pending' }).success).toBe(false);
  });

  it('rejects invalid status', () => {
    expect(rsvpSchema.safeParse({ status: 'maybe' }).success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('accepts valid login', () => {
    expect(loginSchema.safeParse({ email: 'test@example.com', password: 'password123' }).success).toBe(true);
  });

  it('rejects empty email', () => {
    expect(loginSchema.safeParse({ email: '', password: 'password123' }).success).toBe(false);
  });

  it('rejects invalid email', () => {
    expect(loginSchema.safeParse({ email: 'invalid', password: 'password123' }).success).toBe(false);
  });

  it('rejects short password', () => {
    expect(loginSchema.safeParse({ email: 'test@example.com', password: '12345' }).success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('accepts valid registration', () => {
    expect(registerSchema.safeParse({ full_name: 'Jane Doe', email: 'jane@example.com', password: 'pass123' }).success).toBe(true);
  });

  it('rejects empty name', () => {
    expect(registerSchema.safeParse({ full_name: '', email: 'jane@example.com', password: 'pass123' }).success).toBe(false);
  });

  it('rejects name > 40 chars', () => {
    expect(registerSchema.safeParse({ full_name: 'a'.repeat(41), email: 'jane@example.com', password: 'pass123' }).success).toBe(false);
  });
});
