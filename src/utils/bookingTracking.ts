import { useEffect, useState } from 'react';

export const PARTNER_BOOKING_LINKS = {
  neria: 'https://calendar.app.google/ojqb3rTQTzjJ66Hp8',
  tauani: 'https://calendar.app.google/bKbq6c1mLEP9KQSh9',
} as const;

export const DEFAULT_WHATSAPP_MESSAGE =
  'Olá! Gostaria de agendar um diagnóstico. Qual seria a disponibilidade?';

export const DEFAULT_BOOKING_URL = `https://wa.me/5567981246558?text=${encodeURIComponent(
  DEFAULT_WHATSAPP_MESSAGE
)}`;

export type BookingPartner = 'neria' | 'tauani' | null;

export interface BookingDestination {
  url: string;
  partner: BookingPartner;
  isCalendar: boolean;
  ref: string | null;
}

export function getRefFromLocation(): string | null {
  if (typeof window === 'undefined') return null;

  const findCaseInsensitiveRef = (params: URLSearchParams): string | null => {
    const direct = params.get('ref');
    if (direct) return direct;
    for (const [key, value] of params.entries()) {
      if (key.toLowerCase() === 'ref' && value) return value;
    }
    return null;
  };

  const searchParams = new URLSearchParams(window.location.search);
  const queryRef = findCaseInsensitiveRef(searchParams);
  if (queryRef) return queryRef;

  const hash = window.location.hash;
  const queryIndex = hash.indexOf('?');
  if (queryIndex !== -1) {
    const hashParams = new URLSearchParams(hash.slice(queryIndex));
    const hashRef = findCaseInsensitiveRef(hashParams);
    if (hashRef) return hashRef;
  }

  return null;
}

export function resolveBookingDestination(): BookingDestination {
  const rawRef = getRefFromLocation();
  const normalizedRef = rawRef ? rawRef.trim().replace(/\/+$/, '').toLowerCase() : '';

  if (normalizedRef.endsWith('neria')) {
    return {
      url: PARTNER_BOOKING_LINKS.neria,
      partner: 'neria',
      isCalendar: true,
      ref: rawRef,
    };
  }

  if (normalizedRef.endsWith('tauani')) {
    return {
      url: PARTNER_BOOKING_LINKS.tauani,
      partner: 'tauani',
      isCalendar: true,
      ref: rawRef,
    };
  }

  return {
    url: DEFAULT_BOOKING_URL,
    partner: null,
    isCalendar: false,
    ref: rawRef,
  };
}

export function useBookingDestination(): BookingDestination {
  const [destination, setDestination] = useState<BookingDestination>(() =>
    resolveBookingDestination()
  );

  useEffect(() => {
    const update = () => setDestination(resolveBookingDestination());
    update();
    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener('hashchange', update);
    };
  }, []);

  return destination;
}
