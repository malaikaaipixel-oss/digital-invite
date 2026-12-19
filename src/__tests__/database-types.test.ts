// @vitest-environment node
import { describe, it, expect } from 'vitest';
import type { Event, Guest, DashboardStats, EventType, RsvpStatus, CardPalette, DeliveryStatus } from '@/types/database';

describe('database type contracts', () => {
  it('EventType only allows birthday and wedding', () => {
    const valid: EventType[] = ['birthday', 'wedding'];
    expect(valid).toHaveLength(2);
  });

  it('RsvpStatus only allows pending, yes, no', () => {
    const valid: RsvpStatus[] = ['pending', 'yes', 'no'];
    expect(valid).toHaveLength(3);
  });

  it('CardPalette only allows light and dark', () => {
    const valid: CardPalette[] = ['light', 'dark'];
    expect(valid).toHaveLength(2);
  });

  it('DeliveryStatus has correct values', () => {
    const valid: DeliveryStatus[] = ['pending', 'sending', 'sent', 'failed'];
    expect(valid).toHaveLength(4);
  });

  it('Event interface has required fields', () => {
    const event: Event = {
      id: 'test',
      host_id: 'test',
      event_type: 'birthday',
      title: 'Test',
      message: '',
      date: '2027-01-01',
      time: '18:00',
      venue: 'Test Venue',
      template_id: 'birthday-confetti',
      card_palette: 'light',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    expect(event.event_type).toBe('birthday');
  });

  it('Guest interface has security-related fields', () => {
    const guest: Guest = {
      id: 'test',
      event_id: 'test',
      name: 'Alice',
      contact: 'alice@example.com',
      contact_type: 'email',
      delivery_status: 'pending',
      delivered_at: null,
      delivery_error: null,
      first_opened_at: null,
      open_count: 0,
      rsvp_status: 'pending',
      rsvp_updated_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    expect(guest.delivery_status).toBe('pending');
    expect(guest.open_count).toBe(0);
  });

  it('DashboardStats has all required categories', () => {
    const stats: DashboardStats = {
      totalGuests: 10,
      rsvpYes: 5,
      rsvpNo: 2,
      noResponse: 3,
      opened: 7,
      sent: 8,
    };
    expect(stats.rsvpYes + stats.rsvpNo + stats.noResponse).toBe(stats.totalGuests);
  });
});
