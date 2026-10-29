/**
 * Country centroids, for the daily puzzle's distance feedback.
 *
 * A centroid is a deliberate simplification: guessing "Chile" and being told you are 400 km
 * away measures from the middle of a 4,300 km-long country. It is the right trade for a guessing
 * game — the alternative is shipping real country polygons, which is megabytes of geometry to
 * make a hint marginally fairer — but it is a simplification, not an accuracy claim.
 */
export type Country = { code: string; name: string; lat: number; lng: number };

export const COUNTRIES: Country[] = [
  { code: 'AF', name: 'Afghanistan', lat: 33.94, lng: 67.71 },
  { code: 'AR', name: 'Argentina', lat: -38.42, lng: -63.62 },
  { code: 'AU', name: 'Australia', lat: -25.27, lng: 133.78 },
  { code: 'AT', name: 'Austria', lat: 47.52, lng: 14.55 },
  { code: 'BD', name: 'Bangladesh', lat: 23.68, lng: 90.36 },
  { code: 'BE', name: 'Belgium', lat: 50.5, lng: 4.47 },
  { code: 'BO', name: 'Bolivia', lat: -16.29, lng: -63.59 },
  { code: 'BR', name: 'Brazil', lat: -14.24, lng: -51.93 },
  { code: 'KH', name: 'Cambodia', lat: 12.57, lng: 104.99 },
  { code: 'CA', name: 'Canada', lat: 56.13, lng: -106.35 },
  { code: 'CL', name: 'Chile', lat: -35.68, lng: -71.54 },
  { code: 'CN', name: 'China', lat: 35.86, lng: 104.2 },
  { code: 'CO', name: 'Colombia', lat: 4.57, lng: -74.3 },
  { code: 'CR', name: 'Costa Rica', lat: 9.75, lng: -83.75 },
  { code: 'HR', name: 'Croatia', lat: 45.1, lng: 15.2 },
  { code: 'CZ', name: 'Czechia', lat: 49.82, lng: 15.47 },
  { code: 'DK', name: 'Denmark', lat: 56.26, lng: 9.5 },
  { code: 'EG', name: 'Egypt', lat: 26.82, lng: 30.8 },
  { code: 'ET', name: 'Ethiopia', lat: 9.15, lng: 40.49 },
  { code: 'FI', name: 'Finland', lat: 61.92, lng: 25.75 },
  { code: 'FR', name: 'France', lat: 46.23, lng: 2.21 },
  { code: 'GE', name: 'Georgia', lat: 42.32, lng: 43.36 },
  { code: 'DE', name: 'Germany', lat: 51.17, lng: 10.45 },
  { code: 'GR', name: 'Greece', lat: 39.07, lng: 21.82 },
  { code: 'GT', name: 'Guatemala', lat: 15.78, lng: -90.23 },
  { code: 'IS', name: 'Iceland', lat: 64.96, lng: -19.02 },
  { code: 'IN', name: 'India', lat: 20.59, lng: 78.96 },
  { code: 'ID', name: 'Indonesia', lat: -0.79, lng: 113.92 },
  { code: 'IR', name: 'Iran', lat: 32.43, lng: 53.69 },
  { code: 'IE', name: 'Ireland', lat: 53.41, lng: -8.24 },
  { code: 'IL', name: 'Israel', lat: 31.05, lng: 34.85 },
  { code: 'IT', name: 'Italy', lat: 41.87, lng: 12.57 },
  { code: 'JP', name: 'Japan', lat: 36.2, lng: 138.25 },
  { code: 'JO', name: 'Jordan', lat: 30.59, lng: 36.24 },
  { code: 'KZ', name: 'Kazakhstan', lat: 48.02, lng: 66.92 },
  { code: 'KE', name: 'Kenya', lat: -0.02, lng: 37.91 },
  { code: 'KG', name: 'Kyrgyzstan', lat: 41.2, lng: 74.77 },
  { code: 'LA', name: 'Laos', lat: 19.86, lng: 102.5 },
  { code: 'MY', name: 'Malaysia', lat: 4.21, lng: 101.98 },
  { code: 'MX', name: 'Mexico', lat: 23.63, lng: -102.55 },
  { code: 'MN', name: 'Mongolia', lat: 46.86, lng: 103.85 },
  { code: 'ME', name: 'Montenegro', lat: 42.71, lng: 19.37 },
  { code: 'MA', name: 'Morocco', lat: 31.79, lng: -7.09 },
  { code: 'NA', name: 'Namibia', lat: -22.96, lng: 18.49 },
  { code: 'NP', name: 'Nepal', lat: 28.39, lng: 84.12 },
  { code: 'NL', name: 'Netherlands', lat: 52.13, lng: 5.29 },
  { code: 'NZ', name: 'New Zealand', lat: -40.9, lng: 174.89 },
  { code: 'NO', name: 'Norway', lat: 60.47, lng: 8.47 },
  { code: 'OM', name: 'Oman', lat: 21.51, lng: 55.92 },
  { code: 'PK', name: 'Pakistan', lat: 30.38, lng: 69.35 },
  { code: 'PE', name: 'Peru', lat: -9.19, lng: -75.02 },
  { code: 'PH', name: 'Philippines', lat: 12.88, lng: 121.77 },
  { code: 'PL', name: 'Poland', lat: 51.92, lng: 19.15 },
  { code: 'PT', name: 'Portugal', lat: 39.4, lng: -8.22 },
  { code: 'RO', name: 'Romania', lat: 45.94, lng: 24.97 },
  { code: 'RU', name: 'Russia', lat: 61.52, lng: 105.32 },
  { code: 'SA', name: 'Saudi Arabia', lat: 23.89, lng: 45.08 },
  { code: 'RS', name: 'Serbia', lat: 44.02, lng: 21.01 },
  { code: 'SG', name: 'Singapore', lat: 1.35, lng: 103.82 },
  { code: 'ZA', name: 'South Africa', lat: -30.56, lng: 22.94 },
  { code: 'KR', name: 'South Korea', lat: 35.91, lng: 127.77 },
  { code: 'ES', name: 'Spain', lat: 40.46, lng: -3.75 },
  { code: 'LK', name: 'Sri Lanka', lat: 7.87, lng: 80.77 },
  { code: 'SE', name: 'Sweden', lat: 60.13, lng: 18.64 },
  { code: 'CH', name: 'Switzerland', lat: 46.82, lng: 8.23 },
  { code: 'TW', name: 'Taiwan', lat: 23.7, lng: 120.96 },
  { code: 'TZ', name: 'Tanzania', lat: -6.37, lng: 34.89 },
  { code: 'TH', name: 'Thailand', lat: 15.87, lng: 100.99 },
  { code: 'TR', name: 'Türkiye', lat: 38.96, lng: 35.24 },
  { code: 'UA', name: 'Ukraine', lat: 48.38, lng: 31.17 },
  { code: 'AE', name: 'United Arab Emirates', lat: 23.42, lng: 53.85 },
  { code: 'GB', name: 'United Kingdom', lat: 55.38, lng: -3.44 },
  { code: 'US', name: 'United States', lat: 37.09, lng: -95.71 },
  { code: 'UZ', name: 'Uzbekistan', lat: 41.38, lng: 64.59 },
  { code: 'VN', name: 'Vietnam', lat: 14.06, lng: 108.28 },
];

export const countryByCode = (code: string) => COUNTRIES.find((c) => c.code === code);

/** Great-circle distance in kilometres. */
export function haversine(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

/** Initial bearing from a to b, in degrees — drives the direction arrow. */
export function bearing(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const dLng = toRad(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (Math.atan2(y, x) * 180) / Math.PI;
}
