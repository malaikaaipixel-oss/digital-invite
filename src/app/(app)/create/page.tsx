'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getTemplatesByCategory } from '@/components/invitations/templates';
import { TemplateCard } from '@/components/invitations/TemplateCard';
import { InvitationCard } from '@/components/invitations/InvitationCard';
import { Spinner } from '@/components/ui';
import type { CardPalette, EventType } from '@/types/database';
import { Plus, Trash2, ChevronLeft, ChevronRight, Heart, Cake } from 'lucide-react';

interface SubEventEntry {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
}

function newId() {
  return Math.random().toString(36).slice(2, 10);
}

export default function CreatePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [eventType, setEventType] = useState<EventType>('birthday');
  const [templateId, setTemplateId] = useState('');
  const [palette, setPalette] = useState<CardPalette>('light');

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [venue, setVenue] = useState('');

  const [subEvents, setSubEvents] = useState<SubEventEntry[]>([]);

  const templates = getTemplatesByCategory(eventType);

  const handleEventTypeChange = (type: EventType) => {
    setEventType(type);
    setTemplateId('');
  };

  const addSubEvent = () => {
    setSubEvents((prev) => [...prev, { id: newId(), title: '', date: '', time: '', venue: '' }]);
  };

  const removeSubEvent = (id: string) => {
    setSubEvents((prev) => prev.filter((s) => s.id !== id));
  };

  const updateSubEvent = (id: string, field: keyof Omit<SubEventEntry, 'id'>, value: string) => {
    setSubEvents((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const handleCreate = async () => {
    setError('');
    if (!title.trim()) { setError('Title is required'); return; }
    if (!date) { setError('Date is required'); return; }
    if (!time) { setError('Time is required'); return; }
    if (!venue.trim()) { setError('Venue is required'); return; }
    if (!templateId) { setError('Please select a template'); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: eventType,
          title: title.trim(),
          message: message.trim(),
          date,
          time,
          venue: venue.trim(),
          template_id: templateId,
          card_palette: palette,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to create invitation');
        return;
      }

      const { event } = await res.json();

      if (eventType === 'wedding' && subEvents.length > 0) {
        for (let i = 0; i < subEvents.length; i++) {
          const se = subEvents[i];
          if (!se.title.trim()) continue;
          await fetch(`/api/events/${event.id}/sub-events`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: se.title.trim(),
              date: se.date || date,
              time: se.time || time,
              venue: se.venue.trim() || venue.trim(),
            }),
          });
        }
      }

      router.push('/dashboard');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const stepCount = eventType === 'wedding' ? 4 : 3;
  const canProceed =
    step === 1 ? !!templateId :
    step === 2 ? !!(title.trim() && date && time && venue.trim()) :
    true;

  const stepLabels = eventType === 'wedding'
    ? ['Choose Template', 'Event Details', 'Sub-Events', 'Preview']
    : ['Choose Template', 'Event Details', 'Preview'];

  return (
    <div className="mx-auto max-w-flow">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-ink">Create Invitation</h1>
        <div className="mt-4 flex gap-2">
          {Array.from({ length: stepCount }, (_, i) => i + 1).map((s) => (
            <div key={s} className={`h-1 flex-1 rounded-full ${s <= step ? 'bg-accent' : 'bg-line'}`} />
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">
          Step {step} of {stepCount}: {stepLabels[step - 1]}
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl bg-danger/10 border border-danger/20 px-4 py-3 text-sm text-danger" role="alert">
          {error}
        </div>
      )}

      {step === 1 && (
        <div>
          <div className="mb-6 flex gap-3">
            <button
              onClick={() => handleEventTypeChange('birthday')}
              className={`flex items-center gap-2 rounded-xl border-2 px-5 py-3 text-sm font-semibold transition-all ${
                eventType === 'birthday' ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted hover:border-accent/40'
              }`}
            >
              <Cake className="h-4 w-4" /> Birthday
            </button>
            <button
              onClick={() => handleEventTypeChange('wedding')}
              className={`flex items-center gap-2 rounded-xl border-2 px-5 py-3 text-sm font-semibold transition-all ${
                eventType === 'wedding' ? 'border-accent bg-accent-soft text-accent' : 'border-line text-muted hover:border-accent/40'
              }`}
            >
              <Heart className="h-4 w-4" /> Wedding
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {templates.map((t) => (
              <TemplateCard key={t.id} template={t} selected={templateId === t.id} onSelect={setTemplateId} />
            ))}
          </div>
          <div className="mt-6 flex items-center gap-3">
            <label className="text-sm font-medium text-ink">Color Mode</label>
            <button
              onClick={() => setPalette(palette === 'light' ? 'dark' : 'light')}
              className="btn-secondary text-xs"
            >
              {palette === 'light' ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="title" className="text-sm font-medium text-ink">Title *</label>
            <input
              id="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={50}
              className="input-field"
              placeholder={eventType === 'birthday' ? "Emma's 30th Birthday" : "Sarah & James Wedding"}
            />
            <p className="text-xs text-muted">{title.length}/50</p>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="message" className="text-sm font-medium text-ink">Message</label>
            <textarea
              id="message" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={280}
              className="input-field min-h-[100px] resize-y"
              placeholder={eventType === 'birthday'
                ? "Join us for a celebration! There will be food, drinks, and good times."
                : "We joyfully invite you to celebrate our union."}
            />
            <p className="text-xs text-muted">{message.length}/280</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="date" className="text-sm font-medium text-ink">Date *</label>
              <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="time" className="text-sm font-medium text-ink">Time *</label>
              <input id="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="input-field" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="venue" className="text-sm font-medium text-ink">Venue *</label>
            <input
              id="venue" value={venue} onChange={(e) => setVenue(e.target.value)} maxLength={80}
              className="input-field"
              placeholder={eventType === 'birthday' ? "The Garden Terrace, 12 Oak Lane" : "St. Mary's Chapel, Willow Road"}
            />
            <p className="text-xs text-muted">{venue.length}/80</p>
          </div>
        </div>
      )}

      {step === 3 && eventType === 'wedding' && (
        <div>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-ink">Wedding Sub-Events</h2>
              <p className="mt-1 text-sm text-muted">Add ceremony, reception, or other functions. Each gets its own RSVP.</p>
            </div>
            <button onClick={addSubEvent} className="btn-secondary text-xs gap-1">
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
          {subEvents.length === 0 && (
            <p className="mt-4 text-sm text-muted">
              No sub-events added. You can skip this step or add sub-events like Ceremony and Reception.
            </p>
          )}
          <div className="mt-4 space-y-3">
            {subEvents.map((item) => (
              <div key={item.id} className="card flex gap-3 p-4">
                <div className="flex-1 space-y-2">
                  <input
                    value={item.title}
                    onChange={(e) => updateSubEvent(item.id, 'title', e.target.value)}
                    className="input-field text-sm" placeholder="e.g. Ceremony, Reception" maxLength={50}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date" value={item.date}
                      onChange={(e) => updateSubEvent(item.id, 'date', e.target.value)}
                      className="input-field text-sm"
                    />
                    <input
                      type="time" value={item.time}
                      onChange={(e) => updateSubEvent(item.id, 'time', e.target.value)}
                      className="input-field text-sm"
                    />
                  </div>
                  <input
                    value={item.venue}
                    onChange={(e) => updateSubEvent(item.id, 'venue', e.target.value)}
                    className="input-field text-sm" placeholder="Venue (defaults to main venue)" maxLength={80}
                  />
                </div>
                <button
                  onClick={() => removeSubEvent(item.id)}
                  className="self-start p-1 text-muted hover:text-danger"
                  aria-label="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {((step === 3 && eventType === 'birthday') || (step === 4 && eventType === 'wedding')) && (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-ink">Preview</h2>
          <div className="overflow-hidden rounded-[20px] border border-line">
            <InvitationCard
              templateId={templateId}
              palette={palette}
              eventType={eventType}
              title={title || 'Your Invitation Title'}
              message={message || 'Your invitation message will appear here'}
              date={date || '2027-01-01'}
              time={time || '18:00'}
              venue={venue || 'Venue'}
              subEvents={eventType === 'wedding' ? subEvents.filter((s) => s.title.trim()).map((s) => ({
                title: s.title,
                date: s.date || date || '2027-01-01',
                time: s.time || time || '18:00',
                venue: s.venue || venue || 'Venue',
              })) : undefined}
            />
          </div>
        </div>
      )}

      <div className="mt-8 flex justify-between">
        {step > 1 ? (
          <button onClick={() => { setError(''); setStep(step - 1); }} className="btn-secondary gap-1">
            <ChevronLeft className="h-4 w-4" /> Back
          </button>
        ) : (
          <div />
        )}

        {step < stepCount ? (
          <button onClick={() => { setError(''); setStep(step + 1); }} disabled={!canProceed} className="btn-primary gap-1">
            Next <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button onClick={handleCreate} disabled={loading || !canProceed} className="btn-primary gap-2">
            {loading && <Spinner className="h-4 w-4" />}
            Create Invitation
          </button>
        )}
      </div>
    </div>
  );
}
