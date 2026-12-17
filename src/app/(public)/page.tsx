'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Activity, ArrowRight, HeartPulse, Mail, MapPin, Phone, Quote, Search, ShieldCheck, Smile, UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { DonationCard } from '@/components/donation-card';
import { EmptyState, ErrorState } from '@/components/states';
import { contactService, donationService, statsService } from '@/services';
import { contactSchema, type ContactValues } from '@/schemas';
import { formatMoney, getErrorMessage } from '@/lib/utils';

const COMPATIBILITY: { group: string; gives: string }[] = [
  { group: 'O-', gives: 'Everyone' },
  { group: 'O+', gives: 'O+ A+ B+ AB+' },
  { group: 'A-', gives: 'A- A+ AB- AB+' },
  { group: 'A+', gives: 'A+ AB+' },
  { group: 'B-', gives: 'B- B+ AB- AB+' },
  { group: 'B+', gives: 'B+ AB+' },
  { group: 'AB-', gives: 'AB- AB+' },
  { group: 'AB+', gives: 'AB+' },
];

const STEPS = [
  { title: 'Register as a donor', text: 'Create a free account with your blood group and location so people nearby can find you.' },
  { title: 'Respond to a request', text: 'Browse open requests or wait for a match. Confirm that you can make it on the date and time.' },
  { title: 'Donate safely', text: 'Visit the hospital, donate in about ten minutes, rest, and have a drink and a snack.' },
  { title: 'Close the loop', text: 'The request is marked done so the next person in need can be helped quickly.' },
];

const BENEFITS = [
  { icon: HeartPulse, title: 'Supports your heart health', text: 'Regular donation is associated with healthy iron levels and a routine health check.' },
  { icon: Activity, title: 'A free mini health check', text: 'Pulse, blood pressure, temperature and haemoglobin are checked before every donation.' },
  { icon: Smile, title: 'Feel the difference you make', text: 'One donation can help up to three people, from accident victims to children with thalassemia.' },
  { icon: ShieldCheck, title: 'Safe and sterile', text: 'Single-use needles and trained staff keep every donation clean and low-risk.' },
];

const TESTIMONIALS = [
  { name: 'Rafiq Ahmed', place: 'Dhaka', text: 'My father needed O- blood at 2 a.m. Within an hour LifeFlow had put us in touch with two donors. I still cannot thank them enough.' },
  { name: 'Mitu Akter', place: 'Chattogram', text: 'I registered during a campus drive. Since then I have donated three times, and every request told me exactly where to go and when.' },
  { name: 'Dr. Sabbir Hossain', place: 'Rajshahi', text: 'As a volunteer I update request statuses from my phone. It keeps wards informed and donors confident that their effort counts.' },
];

function Stat({ value, label, loading }: { value: string; label: string; loading: boolean }) {
  return (
    <div className="text-center">
      {loading ? <Skeleton className="mx-auto h-10 w-24 bg-white/20" /> : <p className="font-display text-4xl font-semibold text-white sm:text-5xl">{value}</p>}
      <p className="mt-2 text-sm text-brand-200">{label}</p>
    </div>
  );
}

function ContactForm() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactValues>({ resolver: zodResolver(contactSchema) });
  const onSubmit = async (values: ContactValues) => {
    try {
      const r = await contactService.send(values);
      toast.success(r.message);
      reset();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-2xl border bg-white p-6 shadow-soft" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" error={errors.name?.message} htmlFor="c-name"><Input id="c-name" {...register('name')} aria-invalid={!!errors.name} /></Field>
        <Field label="Email" error={errors.email?.message} htmlFor="c-email"><Input id="c-email" type="email" {...register('email')} aria-invalid={!!errors.email} /></Field>
      </div>
      <Field label="Subject" error={errors.subject?.message} htmlFor="c-subject"><Input id="c-subject" {...register('subject')} aria-invalid={!!errors.subject} /></Field>
      <Field label="Message" error={errors.message?.message} htmlFor="c-message"><Textarea id="c-message" {...register('message')} aria-invalid={!!errors.message} /></Field>
      <Button type="submit" loading={isSubmitting}>Send message</Button>
    </form>
  );
}

export default function HomePage() {
  const stats = useQuery({ queryKey: ['stats', 'public'], queryFn: statsService.public });
  const featured = useQuery({ queryKey: ['donations', 'public', 'featured'], queryFn: () => donationService.listPublic({ page: 1, limit: 6 }) });

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-950 text-white">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-brand-700/40 blur-3xl" />
        <div className="container relative grid gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-24">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="text-balance text-4xl font-semibold leading-[1.1] sm:text-5xl lg:text-6xl">
              When someone needs blood, the right donor should be one search away.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-brand-100">
              LifeFlow connects patients’ families with willing donors across all 64 districts of Bangladesh, and keeps every request visible until it is fulfilled.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="light"><Link href="/register"><UserPlus className="h-5 w-5" /> Join as a Donor</Link></Button>
              <Button asChild size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"><Link href="/search"><Search className="h-5 w-5" /> Search Donors</Link></Button>
            </div>
          </motion.div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur" aria-label="Who can give to whom">
            <p className="mb-1 font-display text-lg font-semibold">Who can give to whom</p>
            <p className="mb-4 text-sm text-brand-200">Red cell compatibility at a glance.</p>
            <ul className="grid grid-cols-2 gap-3">
              {COMPATIBILITY.map((c) => (
                <li key={c.group} className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white font-bold text-brand-800">{c.group}</span>
                  <span className="text-xs leading-snug text-brand-100"><span className="block text-[11px] text-brand-300">Can give to</span>{c.gives}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="container grid scroll-mt-20 gap-10 py-20 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="text-3xl font-semibold text-brand-950 sm:text-4xl">A community platform, not just a directory</h2>
          <p className="mt-4 text-muted-foreground">
            LifeFlow is run by volunteers and funded by supporters. Families post a request in under two minutes, donors respond with a tap, and volunteers keep statuses honest so nobody waits on a request that is already covered.
          </p>
          <p className="mt-3 text-muted-foreground">
            Every contribution to our funding page goes toward volunteer coordination, awareness drives and keeping this platform free for everyone who needs it.
          </p>
          <Button asChild variant="soft" className="mt-6"><Link href="/donation-requests">See open requests <ArrowRight className="h-4 w-4" /></Link></Button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Users, t: 'Donors by location', d: 'Search by blood group, district and upazila.' },
            { icon: HeartPulse, t: 'Live request status', d: 'Pending, in progress, done or canceled.' },
            { icon: ShieldCheck, t: 'Verified payments', d: 'Funding is confirmed server-side with Stripe.' },
            { icon: Smile, t: 'Friendly assistant', d: 'Ask the AI about eligibility and aftercare.' },
          ].map((f) => (
            <div key={f.t} className="rounded-xl border bg-white p-4 shadow-soft">
              <f.icon className="mb-3 h-6 w-6 text-brand-700" />
              <p className="font-semibold">{f.t}</p>
              <p className="mt-1 text-sm text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-brand-50 py-20">
        <div className="container">
          <h2 className="max-w-2xl text-3xl font-semibold text-brand-950 sm:text-4xl">How blood donation works on LifeFlow</h2>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-xl bg-white p-5 shadow-soft">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-800 text-sm font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Benefits */}
      <section className="container py-20">
        <h2 className="max-w-2xl text-3xl font-semibold text-brand-950 sm:text-4xl">Why donate blood</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <div key={b.title} className="rounded-xl border bg-white p-5">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-brand-700"><b.icon className="h-5 w-5" /></span>
              <h3 className="mt-4 font-semibold">{b.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured requests */}
      <section className="bg-secondary py-20">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-3xl font-semibold text-brand-950 sm:text-4xl">Requests that need a donor now</h2>
            <Button asChild variant="outline"><Link href="/donation-requests">View all requests</Link></Button>
          </div>
          <div className="mt-8">
            {featured.isLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-52" />)}</div>
            ) : featured.isError ? (
              <ErrorState message={getErrorMessage(featured.error)} onRetry={() => featured.refetch()} />
            ) : featured.data && featured.data.data.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{featured.data.data.map((r) => <DonationCard key={r.id} request={r} />)}</div>
            ) : (
              <EmptyState title="No open requests right now" description="Every current request has been taken up. Check back soon." />
            )}
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="bg-brand-900 py-16">
        <div className="container grid grid-cols-2 gap-8 lg:grid-cols-4">
          <Stat loading={stats.isLoading} value={(stats.data?.totalDonors ?? 0).toLocaleString()} label="Registered donors" />
          <Stat loading={stats.isLoading} value={(stats.data?.totalRequests ?? 0).toLocaleString()} label="Blood requests posted" />
          <Stat loading={stats.isLoading} value={(stats.data?.completedDonations ?? 0).toLocaleString()} label="Donations completed" />
          <Stat loading={stats.isLoading} value={formatMoney(stats.data?.totalFunding ?? 0, stats.data?.currency)} label="Verified funding raised" />
        </div>
      </section>

      {/* Testimonials */}
      <section className="container py-20">
        <h2 className="max-w-2xl text-3xl font-semibold text-brand-950 sm:text-4xl">Stories from our community</h2>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="flex flex-col rounded-xl border bg-white p-6 shadow-soft">
              <Quote className="h-6 w-6 text-brand-300" />
              <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-foreground/90">{t.text}</blockquote>
              <figcaption className="mt-5 text-sm"><span className="font-semibold">{t.name}</span><span className="text-muted-foreground"> · {t.place}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-20 bg-brand-50 py-20">
        <div className="container grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-semibold text-brand-950 sm:text-4xl">Talk to the LifeFlow team</h2>
            <p className="mt-4 text-muted-foreground">Questions about donating, hosting a blood drive or volunteering? Send a message and a volunteer will reply.</p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex items-center gap-3"><Mail className="h-5 w-5 text-brand-700" /> support@lifeflow.org</li>
              <li className="flex items-center gap-3"><Phone className="h-5 w-5 text-brand-700" /> +880 1700-000000</li>
              <li className="flex items-center gap-3"><MapPin className="h-5 w-5 text-brand-700" /> Dhaka, Bangladesh</li>
            </ul>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
