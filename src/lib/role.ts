import { useEffect, useState } from 'react';

export type Role = 'customer' | 'business';

const ROLE_KEY = 'deaf-verified:role';
const listeners = new Set<() => void>();
let cached: Role | null = null;

export function getRole(): Role {
  if (cached) return cached;
  try {
    const raw = window.localStorage.getItem(ROLE_KEY);
    if (raw === 'business' || raw === 'customer') {
      cached = raw;
      return cached;
    }
  } catch {
    // Fall through to the default role below.
  }
  cached = 'customer';
  return cached;
}

export function setRole(role: Role): void {
  cached = role;
  try {
    window.localStorage.setItem(ROLE_KEY, role);
  } catch {
    // Storage unavailable: the in-memory role still applies for this visit.
  }
  listeners.forEach((listener) => listener());
}

export function useRole(): [Role, (role: Role) => void] {
  const [role, setRoleState] = useState<Role>(getRole);

  useEffect(() => {
    const update = () => setRoleState(getRole());
    listeners.add(update);
    return () => {
      listeners.delete(update);
    };
  }, []);

  return [role, setRole];
}
