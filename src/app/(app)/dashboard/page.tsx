'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { StatCard, EmptyState, Spinner } from '@/components/ui';
import type { Event, Guest, SubEvent } from '@/types/database';
import { Copy, Trash2, ChevronDown, ChevronUp, Plus, Send, Check, Mail, Eye, RefreshCw, UserPlus } from 'lucide-react';

interface EventWithDetails extends Event {
  guests: Guest[];
  sub_events: SubEvent[];
}

function computeStats(guests: Guest[]) {
  return {
    totalGuests: guests.length,
    rsvpYes: guests.filter((g) => g.rsvp_status === 'yes').length,
    rsvpNo: guests.filter((g) => g.rsvp_status === 'no').length,
    noResponse: guests.filter((g) => g.rsvp_status === 'pending').length,
    opened: guests.filter((g) => g.open_count > 0).length,
    sent: guests.filter((g) => g.delivery_status === 'sent').length,
  };
}

export default function DashboardPage() {
  const [events, setEvents] = useState<EventWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sendingEventId, setSendingEventId] = useState<string | null>(null);
  const [addingGuestTo, setAddingGuestTo] = useState<string | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestError, setGuestError] = useState('');

  const fetchEvents = useCallback(async () => {
    const res = await fetch('/api/events');
    if (res.ok) {
      const data = await res.json();
      setEvents(data.events || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this event? All guest data will be lost.')) return;
    const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setEvents((prev) => prev.filter((e) => e.id !== id));
      if (expandedId === id) setExpandedId(null);
    }
  };

  const handleCopyLink = async (eventId: string, guestId: string) => {
    try {
      const res = await fetch(`/api/events/${eventId}/guests/${guestId}/invite-link`);
      if (res.ok) {
        const data = await res.json();
        await navigator.clipboard.writeText(data.inviteUrl);
        setCopiedId(guestId);
        setTimeout(() => setCopiedId(null), 2000);
      }
    } catch { /* clipboard error */ }
  };

  const handleSendInvites = async (eventId: string) => {
    setSendingEventId(eventId);
    try {
      await fetch(`/api/events/${eventId}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      await fetchEvents();
    } finally {
      setSendingEventId(null);
    }
  };

  const handleRetry = async (eventId: string, guestId: string) => {
    await fetch(`/api/events/${eventId}/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guestIds: [guestId] }),
    });
    await fetchEvents();
  };

  const handleAddGuest = async (eventId: string) => {
    setGuestError('');
    if (!guestName.trim()) { setGuestError('Name is required'); return; }
    if (guestName.trim().length > 40) { setGuestError('Name must be 40 characters or fewer'); return; }
    if (!guestEmail.trim()) { setGuestError('Email is required'); return; }

    const res = await fetch(`/api/events/${eventId}/guests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: guestName.trim(), contact: guestEmail.trim(), contact_type: 'email' }),
    });

    if (res.ok) {
      setGuestName('');
      setGuestEmail('');
      setAddingGuestTo(null);
      await fetchEvents();
    } else {
      const data = await res.json();
      setGuestError(data.error || 'Failed to add guest');
    }
  };

  const handleDeleteGuest = async (eventId: string, guestId: string) => {
    if (!confirm('Remove this guest?')) return;
    const res = await fetch(`/api/events/${eventId}/guests/${guestId}`, { method: 'DELETE' });
    if (res.ok) await fetchEvents();
  };

  const totalGuests = events.reduce((sum, e) => sum + (e.guests?.length || 0), 0);
  const totalYes = events.reduce((sum, e) => sum + (e.guests?.filter((g) => g.rsvp_status === 'yes').length || 0), 0);
  const totalOpened = events.reduce((sum, e) => sum + (e.guests?.filter((g) => g.open_count > 0).length || 0), 0);

  if (loading) {
    return <div className="flex justify-center py-20"><Spinner /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Dashboard</h1>
          <p className="text-sm text-muted">Manage your invitations</p>
        </div>
        <Link href="/create" className="btn-primary gap-2">
          <Plus className="h-4 w-4" /> New Invitation
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Events" value={events.length} />
        <StatCard label="Guests" value={totalGuests} />
        <StatCard label="RSVPs Yes" value={totalYes} color="success" />
        <StatCard label="Opened" value={totalOpened} />
      </div>

      {events.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Create your first invite"
            description="Create a birthday or wedding invitation and start collecting RSVPs."
            action={<Link href="/create" className="btn-primary">Create Invitation</Link>}
          />
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {events.map((evt) => {
            const stats = computeStats(evt.guests || []);
            const isExpanded = expandedId === evt.id;

            return (
              <div key={evt.id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`pill ${evt.event_type === 'birthday' ? 'pill-accent' : 'pill-success'}`}>
                        {evt.event_type}
                      </span>
                      <h3 className="truncate text-lg font-semibold text-ink">{evt.title}</h3>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {evt.date} &middot; {evt.time} &middot; {evt.venue}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={() => handleSendInvites(evt.id)}
                      disabled={sendingEventId === evt.id}
                      className="btn-ghost text-xs gap-1"
                      title="Send invitations"
                    >
                      {sendingEventId === evt.id ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => handleDelete(evt.id)}
                      className="btn-ghost text-xs text-danger hover:text-danger"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  <span className="pill-accent">{stats.totalGuests} guests</span>
                  <span className="pill-success">{stats.rsvpYes} yes</span>
                  <span className="pill-danger">{stats.rsvpNo} no</span>
                  <span className="pill-warning">{stats.noResponse} pending</span>
                  <span className="pill-muted"><Eye className="inline h-3 w-3 mr-1" />{stats.opened} opened</span>
                  <span className="pill-muted"><Mail className="inline h-3 w-3 mr-1" />{stats.sent} sent</span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : evt.id)}
                    className="flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    {isExpanded ? 'Hide' : 'View'} Guests
                  </button>
                  <button
                    onClick={() => { setAddingGuestTo(addingGuestTo === evt.id ? null : evt.id); setGuestError(''); }}
                    className="flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    <UserPlus className="h-3.5 w-3.5" /> Add Guest
                  </button>
                </div>

                {addingGuestTo === evt.id && (
                  <div className="mt-4 rounded-xl border border-line p-4">
                    <h4 className="text-sm font-medium text-ink mb-3">Add a guest</h4>
                    {guestError && (
                      <p className="mb-3 text-xs text-danger" role="alert">{guestError}</p>
                    )}
                    <div className="flex gap-2">
                      <input
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Guest name"
                        maxLength={40}
                        className="input-field flex-1 text-sm"
                      />
                      <input
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="guest@email.com"
                        type="email"
                        className="input-field flex-1 text-sm"
                      />
                      <button onClick={() => handleAddGuest(evt.id)} className="btn-primary text-xs">
                        Add
                      </button>
                    </div>
                  </div>
                )}

                {isExpanded && (
                  <div className="mt-4">
                    {(!evt.guests || evt.guests.length === 0) ? (
                      <p className="py-4 text-center text-sm text-muted">No guests yet</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-line text-left">
                              <th className="pb-2 font-medium text-muted">Name</th>
                              <th className="pb-2 font-medium text-muted">Email</th>
                              <th className="pb-2 font-medium text-muted">RSVP</th>
                              <th className="pb-2 font-medium text-muted">Delivery</th>
                              <th className="pb-2 font-medium text-muted">Opened</th>
                              <th className="pb-2 font-medium text-muted">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {evt.guests.map((g) => (
                              <tr key={g.id} className="border-b border-line last:border-0">
                                <td className="py-2 text-ink">{g.name}</td>
                                <td className="py-2 text-muted">{g.contact}</td>
                                <td className="py-2">
                                  <span className={
                                    g.rsvp_status === 'yes' ? 'pill-success' :
                                    g.rsvp_status === 'no' ? 'pill-danger' :
                                    'pill-warning'
                                  }>
                                    {g.rsvp_status === 'pending' ? 'No response' : g.rsvp_status}
                                  </span>
                                </td>
                                <td className="py-2">
                                  <span className={
                                    g.delivery_status === 'sent' ? 'pill-success' :
                                    g.delivery_status === 'failed' ? 'pill-danger' :
                                    g.delivery_status === 'sending' ? 'pill-accent' :
                                    'pill-muted'
                                  }>
                                    {g.delivery_status}
                                  </span>
                                </td>
                                <td className="py-2 text-muted">{g.open_count > 0 ? `${g.open_count}x` : '—'}</td>
                                <td className="py-2">
                                  <div className="flex gap-1">
                                    <button
                                      onClick={() => handleCopyLink(evt.id, g.id)}
                                      className="p-1 text-muted hover:text-accent"
                                      title="Copy invite link"
                                    >
                                      {copiedId === g.id ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                                    </button>
                                    {g.delivery_status === 'failed' && (
                                      <button
                                        onClick={() => handleRetry(evt.id, g.id)}
                                        className="p-1 text-muted hover:text-accent"
                                        title="Retry send"
                                      >
                                        <RefreshCw className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                    <button
                                      onClick={() => handleDeleteGuest(evt.id, g.id)}
                                      className="p-1 text-muted hover:text-danger"
                                      title="Remove guest"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
