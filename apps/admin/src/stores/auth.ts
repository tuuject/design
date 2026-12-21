import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** The demo's roles. A key, not a name: the name is UI copy (`settings.roles.<role>.label`). */
export const USER_ROLES = ['admin', 'ops', 'viewer'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface AdminUser {
  name: string;
  email: string;
  role: UserRole;
}

interface AuthState {
  user: AdminUser | null;
  login: (user: AdminUser) => void;
  logout: () => void;
}

/** Mock auth session. A non-null `user` means authenticated; persisted so reloads stay signed in. */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    {
      name: 'koi-admin-auth',
      partialize: (state) => ({ user: state.user }),
      // v1: `role` became a key. A v0 session holds the Chinese name of the one role the demo account had.
      version: 1,
      migrate: (persisted, version) => {
        const { user } = persisted as { user: (Omit<AdminUser, 'role'> & { role: string }) | null };
        return { user: user && version < 1 ? { ...user, role: 'admin' as const } : (user as AdminUser | null) };
      },
    },
  ),
);
