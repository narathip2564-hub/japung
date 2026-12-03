import { trainRoutes } from '../places/trainRoutes';
import type { Language } from '../i18n';

export type TransportMode = 'train' | 'bus' | 'taxi';
export type TravelChoice = { mode: TransportMode; line: string };
export type TravelPoint = { lat: number | null; lng: number | null; area: string; station: string };

export function formatTravelDuration(totalMinutes: number, language: Language): string {
  if (totalMinutes < 60) return `${totalMinutes} ${language === 'th' ? 'นาที' : language === 'ja' ? '分' : 'min'}`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (language === 'ja') return `${hours}時間${minutes ? `${minutes}分` : ''}`;
  const hourText = `${hours} ${language === 'th' ? 'ชั่วโมง' : 'hr'}`;
  return minutes ? `${hourText} ${minutes} ${language === 'th' ? 'นาที' : 'min'}` : hourText;
}

export function straightLineKm(a: TravelPoint, b: TravelPoint): number | null {
  if (a.lat == null || a.lng == null || b.lat == null || b.lng == null) return null;
  const radians = Math.PI / 180;
  const dLat = (b.lat - a.lat) * radians;
  const dLng = (b.lng - a.lng) * radians;
  const value = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * radians) * Math.cos(b.lat * radians) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(value)));
}

// Rough planning estimate from straight-line distance. It is not a timetable or live route.
export function estimatedMinutes(a: TravelPoint, b: TravelPoint, mode: TransportMode): number | null {
  const distance = straightLineKm(a, b);
  if (distance === null) return null;
  const speed = mode === 'train' ? distance > 120 ? 130 : distance > 30 ? 65 : 32
    : mode === 'bus' ? distance > 100 ? 45 : 20
    : distance > 100 ? 60 : 28;
  const routeFactor = mode === 'train' ? 1.25 : mode === 'bus' ? 1.5 : 1.35;
  const access = mode === 'train' ? 15 : mode === 'bus' ? 10 : 5;
  return Math.max(5, Math.ceil((distance * routeFactor / speed * 60 + access) / 5) * 5);
}

export function suggestedTrainRoute(from: TravelPoint, to: TravelPoint): string {
  const area = from.area.replace(/^tokyo-/, '');
  const route = trainRoutes[area]?.[to.station] ?? '';
  return route.startsWith('Walk') ? '' : route;
}

export const knownTrainLines = Array.from(new Set(Object.values(trainRoutes)
  .flatMap(routes => Object.values(routes))
  .flatMap(route => route.split(';'))
  .map(segment => segment.replace(/.*(?:change to |^)(JR |Tokyo Metro |Toei |Tobu )/i, '$1').split(' → ')[0].trim())
  .filter(value => /^(JR |Tokyo Metro |Toei |Tobu )/.test(value))));
