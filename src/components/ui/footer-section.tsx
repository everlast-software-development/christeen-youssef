import type { ReactNode } from 'react';
import { BrandLockup } from '@/components/brand/brand-mark';
import { SocialIcon } from '@/components/icons/social-icon';
import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import { TransitionLink } from '@/components/ui/transition-link';
import { bookingLink, navigationItems } from '@/data/navigation';
import { schedule } from '@/data/schedule';
import { socialLinks } from '@/data/socials';
import {
  CLINIC_DIRECTIONS,
  CLINIC_EMAIL,
  CLINIC_HOURS,
  CLINIC_TEL,
  whatsappLink,
} from '@/lib/clinic';

/** Taller under a finger than under a mouse: 44px, against a tighter list. */
const LINK = `${CLEAR_OF_HEADER} inline-block py-1 text-mount/75 transition-colors duration-300 hover:text-mount pointer-coarse:py-2.5`;

/**
 * Ink on every route, and it carries straight on from the booking band above it
 * with a hairline between the two.
 */
export function Footer() {
  return (
    <footer
      data-header-surface="dark"
      className="relative z-10 border-t border-mount/15 bg-ink text-mount"
    >
      {/* The clinic's column is as wide as the email address, which does not break. */}
      <div className="shell grid gap-x-10 gap-y-14 pt-16 pb-10 sm:grid-cols-[1fr_auto] lg:grid-cols-[minmax(0,1fr)_auto_19rem_auto] lg:pt-20 xl:grid-cols-[1.6fr_1fr_1.5fr_1fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <TransitionLink
            href="/"
            aria-label="Dr. Christeen Youssef, home"
            className="inline-flex min-h-11 items-center"
          >
            <BrandLockup />
          </TransitionLink>
          <p className="mt-4 max-w-[30ch] text-[0.95rem]/[1.6] text-mount/65">
            Dermatologist, researcher and founder of {schedule.clinicName}.
          </p>
        </div>

        <Column title="Site">
          <ul>
            {[{ label: 'Home', href: '/' }, ...navigationItems, bookingLink].map(
              (item) => (
                <li key={item.href}>
                  <TransitionLink href={item.href} className={LINK}>
                    {item.label}
                  </TransitionLink>
                </li>
              ),
            )}
          </ul>
        </Column>

        <Column title="Clinic">
          <address className="not-italic">
            <a
              href={CLINIC_DIRECTIONS}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              {schedule.clinicName}
              <br />
              {schedule.address}
            </a>
            <p className="py-1 text-mount/75">{CLINIC_HOURS}</p>
            <a href={CLINIC_TEL} className={LINK}>
              {schedule.phone}
            </a>
            <br />
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              WhatsApp
            </a>
            <br />
            <a href={`mailto:${CLINIC_EMAIL}`} className={LINK}>
              {CLINIC_EMAIL}
            </a>
          </address>
        </Column>

        <Column title="Follow">
          <ul>
            {socialLinks
              .filter(({ platform }) => platform !== 'WhatsApp')
              .map(({ platform, url }) => (
                <li key={platform}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${LINK} group`}
                  >
                    <span className="inline-flex items-center gap-3">
                      <SocialIcon
                        platform={platform}
                        className="size-[1.05em] text-eosin-light"
                      />
                      {platform}
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </Column>

        <p className="border-t border-mount/15 pt-8 text-[0.9rem] text-mount/65 sm:col-span-full">
          © {new Date().getFullYear()} Dr. Christeen Youssef. The information on
          this site is general and does not replace a medical consultation.
        </p>
      </div>
    </footer>
  );
}

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="text-[1rem]/[1.55]">
      <h2 className="mb-3 font-body text-[0.95rem] font-medium tracking-normal text-eosin-light">
        {title}
      </h2>
      {children}
    </div>
  );
}
