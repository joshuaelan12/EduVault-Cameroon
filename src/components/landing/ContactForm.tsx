'use client';

import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

export const CONTACT_TOPICS = ['Payment or activation', 'Missing paper', 'Account or login', 'Suggestion', 'Other'] as const;

export default function ContactForm() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [topic, setTopic] = useState<string>(CONTACT_TOPICS[0]);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot, hidden from people
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (website) {
      setSent(true);
      return;
    }
    if (!name.trim() || !contact.trim() || message.trim().length < 5) {
      toast({ variant: 'destructive', title: 'Please fill in every field', description: 'Add your name, how to reach you and your message.' });
      return;
    }
    setSending(true);
    try {
      await addDoc(collection(firestore, 'contactMessages'), {
        name: name.trim().slice(0, 100),
        contact: contact.trim().slice(0, 120),
        topic,
        message: message.trim().slice(0, 2000),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSent(true);
      setName('');
      setContact('');
      setMessage('');
    } catch {
      toast({
        variant: 'destructive',
        title: 'Message not sent',
        description: 'Something went wrong. Please try again, or contact us on WhatsApp.',
      });
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-8 text-center shadow-sm">
        <CheckCircle2 className="h-10 w-10 text-green-600" aria-hidden="true" />
        <p className="text-lg font-semibold">Message sent – thank you!</p>
        <p className="text-sm text-muted-foreground">We usually reply within one working day, by email or WhatsApp.</p>
        <Button variant="outline" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="cf-name">Your name</Label>
          <Input id="cf-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cf-contact">Email or WhatsApp number</Label>
          <Input
            id="cf-contact"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            maxLength={120}
            placeholder="you@example.com or 6XX XXX XXX"
            required
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="cf-topic">Topic</Label>
        <Select value={topic} onValueChange={setTopic}>
          <SelectTrigger id="cf-topic">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CONTACT_TOPICS.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="cf-message">Message</Label>
        <Textarea
          id="cf-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={2000}
          rows={5}
          placeholder="How can we help? For payment issues, include the email you registered with."
          required
        />
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <Button type="submit" className="w-full sm:w-auto" disabled={sending}>
        {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
        Send message
      </Button>
    </form>
  );
}
