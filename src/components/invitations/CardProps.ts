import type { CardPalette } from '@/types/database';

export interface InvitationCardProps {
  templateId: string;
  palette: CardPalette;
  title: string;
  message: string;
  date: string;
  time: string;
  venue: string;
  eventType: 'birthday' | 'wedding';
  hostName?: string;
  subEvents?: { title: string; date: string; time: string; venue: string }[];
  onTruncation?: (fields: string[]) => void;
}
