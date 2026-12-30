// Tiny class-name joiner (avoids pulling clsx/tailwind-merge dependencies).
export function cn(...values) {
  return values.flat().filter(Boolean).join(' ');
}
