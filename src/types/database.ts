export type EventType = 'birthday' | 'wedding';
export type RsvpStatus = 'pending' | 'yes' | 'no';
export type DeliveryStatus = 'pending' | 'sending' | 'sent' | 'failed';
export type CardPalette = 'light' | 'dark';

export interface HostProfile {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  host_id: string;
  event_type: EventType;
  title: string;
  message: string;
  date: string;
  time: string;
  venue: string;
  template_id: string;
  card_palette: CardPalette;
  created_at: string;
  updated_at: string;
}

export interface SubEvent {
  id: string;
  event_id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  sort_order: number;
  created_at: string;
}

export interface Guest {
  id: string;
  event_id: string;
  name: string;
  contact: string;
  contact_type: 'email' | 'phone';
  delivery_status: DeliveryStatus;
  delivered_at: string | null;
  delivery_error: string | null;
  first_opened_at: string | null;
  open_count: number;
  rsvp_status: RsvpStatus;
  rsvp_updated_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubEventRsvp {
  id: string;
  guest_id: string;
  sub_event_id: string;
  status: RsvpStatus;
  updated_at: string;
}

export interface InvitationOpen {
  id: string;
  guest_id: string;
  opened_at: string;
  user_agent: string | null;
}

export interface DeliveryAttempt {
  id: string;
  guest_id: string;
  status: 'attempted' | 'accepted' | 'failed';
  provider_message_id: string | null;
  error_message: string | null;
  attempted_at: string;
}

export interface DashboardStats {
  totalGuests: number;
  rsvpYes: number;
  rsvpNo: number;
  noResponse: number;
  opened: number;
  sent: number;
}

export interface EventWithStats extends Event {
  guests: Guest[];
  sub_events: SubEvent[];
  stats: DashboardStats;
}
