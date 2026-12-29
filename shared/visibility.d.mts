export type Tier = 'public' | 'member' | 'admin';
export function canSee(role: Tier, visibility: Tier): boolean;
export function filterContent<T extends object>(content: T, role: Tier): T;
