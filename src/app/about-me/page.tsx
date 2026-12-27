import type { Metadata } from 'next';
import { AboutBody } from '@/components/about/about-body';
import { AboutHero } from '@/components/about/about-hero';
import { BookingBand } from '@/components/sections/booking-band';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Dr. Christeen Youssef is a dermatologist in Abu Dhabi, practising in the UAE since 2006. Her appointments, research, conference talks and teaching.',
};

export default function Page() {
  return (
    <main id="main">
      <AboutHero />
      <AboutBody />
      <BookingBand />
    </main>
  );
}
