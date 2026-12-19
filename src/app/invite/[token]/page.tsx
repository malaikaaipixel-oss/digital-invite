'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { InvitationCard } from '@/components/invitations/InvitationCard';
import { Spinner } from '@/components/ui';
import type { EventType, CardPalette, RsvpStatus } from '@/types/database';
import { CheckCircle, XCircle, Mail } from 'lucide-react';

interface InviteData {
  guest: { id: string; name: string; rsvp_status: RsvpStatus };
  event: {
    id: string;
    event_type: EventType;
    title: string;
    message: string;
    date: string;
    time: string;
    venue: string;
    template_id: string;
    card_palette: CardPalette;
    hostName: string;
  };
  subEvents: { id: string; title: string; date: string; time: string; venue: string }[];
  subEventRsvps: { sub_event_id: string; status: string }[];
}

export default function InvitePage() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<InviteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [rsvpStatus, setRsvpStatus] = useState<RsvpStatus>('pending');
  const [subEventChoices, setSubEventChoices] = useState<Record<string, 'yes' | 'no'>>({});

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/invite/${token}`);
        if (!res.ok) {
          setError('This invitation link is invalid or has expired.');
          return;
        }
        const result = await res.json();
        setData(result);
        setRsvpStatus(result.guest.rsvp_status);
        const existing: Record<string, 'yes' | 'no'> = {};
        for (const r of result.subEventRsvps || []) {
          if (r.status === 'yes' || r.status === 'no') {
            existing[r.sub_event_id] = r.status;
          }
        }
        setSubEventChoices(existing);
      } catch {
        setError('Something went wrong loading your invitation.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token]);

  const handleRsvp = async (status: 'yes' | 'no') => {
    setSubmitting(true);
    try {
      const body: { status: string; subEventRsvps?: { subEventId: string; status: string }[] } = { status };
      if (data?.subEvents && data.subEvents.length > 0) {
        body.subEventRsvps = data.subEvents.map((se) => ({
          subEventId: se.id,
          status: subEventChoices[se.id] || status,
        }));
      }
      const res = await fetch(`/api/invite/${token}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setRsvpStatus(status);
        setSubmitted(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <Mail className="mb-4 h-12 w-12 text-muted" />
        <h1 className="text-2xl font-bold text-ink">Invitation Not Found</h1>
        <p className="mt-2 text-muted">{error || 'This invitation link may be invalid or expired.'}</p>
        <Link href="/" className="btn-primary mt-6">Go Home</Link>
      </div>
    );
  }

  const { guest, event, subEvents } = data;

  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto max-w-flow px-4 py-8">
        <div className="overflow-hidden rounded-[20px] border border-line">
          <InvitationCard
            templateId={event.template_id}
            palette={event.card_palette}
            eventType={event.event_type}
            title={event.title}
            message={event.message}
            date={event.date}
            time={event.time}
            venue={event.venue}
            hostName={event.hostName}
            subEvents={subEvents.length > 0 ? subEvents : undefined}
          />
        </div>

        <div className="card mt-8">
          <p className="text-sm text-muted">
            Dear <strong className="text-ink">{guest.name}</strong>, you have been invited by {event.hostName}.
          </p>

          {event.event_type === 'wedding' && subEvents.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-ink mb-3">Events</h3>
              <div className="space-y-3">
                {subEvents.map((se) => (
                  <div key={se.id} className="flex items-center justify-between rounded-xl border border-line p-3">
                    <div>
                      <p className="text-sm font-medium text-ink">{se.title}</p>
                      <p className="text-xs text-muted">{se.date} &middot; {se.time} &middot; {se.venue}</p>
                    </div>
                    {!submitted && rsvpStatus === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSubEventChoices((p) => ({ ...p, [se.id]: 'yes' }))}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                            subEventChoices[se.id] === 'yes'
                              ? 'bg-success text-white'
                              : 'border border-line text-muted hover:border-success hover:text-success'
                          }`}
                        >
                          Yes
                        </button>
                        <button
                          onClick={() => setSubEventChoices((p) => ({ ...p, [se.id]: 'no' }))}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                            subEventChoices[se.id] === 'no'
                              ? 'bg-danger text-white'
                              : 'border border-line text-muted hover:border-danger hover:text-danger'
                          }`}
                        >
                          No
                        </button>
                      </div>
                    )}
                    {(submitted || rsvpStatus !== 'pending') && subEventChoices[se.id] && (
                      <span className={subEventChoices[se.id] === 'yes' ? 'pill-success' : 'pill-danger'}>
                        {subEventChoices[se.id]}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6">
            {submitted ? (
              <div className="text-center">
                <div className={`inline-flex items-center gap-2 ${rsvpStatus === 'yes' ? 'text-success' : 'text-danger'}`}>
                  {rsvpStatus === 'yes' ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                  <span className="text-lg font-semibold">
                    {rsvpStatus === 'yes' ? 'You confirmed your attendance!' : 'You declined the invitation.'}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted">
                  You can change your response by selecting below.
                </p>
                <div className="mt-4 flex justify-center gap-3">
                  <button
                    onClick={() => handleRsvp('yes')}
                    disabled={submitting}
                    className={rsvpStatus === 'yes' ? 'btn-success gap-1 text-sm opacity-60' : 'btn-success gap-1 text-sm'}
                  >
                    <CheckCircle className="h-4 w-4" /> Accept
                  </button>
                  <button
                    onClick={() => handleRsvp('no')}
                    disabled={submitting}
                    className={rsvpStatus === 'no' ? 'btn-danger gap-1 text-sm opacity-60' : 'btn-danger gap-1 text-sm'}
                  >
                    <XCircle className="h-4 w-4" /> Decline
                  </button>
                </div>
              </div>
            ) : rsvpStatus !== 'pending' ? (
              <div className="text-center">
                <p className="text-sm text-muted mb-3">
                  You previously responded: <strong className={rsvpStatus === 'yes' ? 'text-success' : 'text-danger'}>{rsvpStatus}</strong>
                </p>
                <div className="flex justify-center gap-3">
                  <button onClick={() => handleRsvp('yes')} disabled={submitting} className="btn-success gap-1 text-sm">
                    <CheckCircle className="h-4 w-4" /> Accept
                  </button>
                  <button onClick={() => handleRsvp('no')} disabled={submitting} className="btn-danger gap-1 text-sm">
                    <XCircle className="h-4 w-4" /> Decline
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <h3 className="text-sm font-semibold text-ink mb-3">Will you attend?</h3>
                <div className="flex justify-center gap-3">
                  <button onClick={() => handleRsvp('yes')} disabled={submitting} className="btn-success gap-1">
                    {submitting ? <Spinner className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                    Accept
                  </button>
                  <button onClick={() => handleRsvp('no')} disabled={submitting} className="btn-danger gap-1">
                    {submitting ? <Spinner className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    Decline
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
