"use client";

import { create } from "zustand";
import type { User } from "@/types";

type AuthState = {
  user: User | null;
  token: string | null;
  setSession: (token: string, user: User) => void;
  setUser: (user: User) => void;
  hydrate: () => void;
  logout: () => void;
};

export const useAuth = create<AuthState>((set) => ({
  user: null,
  token: null,
  setSession: (token, user) => {
    localStorage.setItem("smartbite-token", token);
    localStorage.setItem("smartbite-user", JSON.stringify(user));
    set({ token, user });
  },
  setUser: (user) => {
    localStorage.setItem("smartbite-user", JSON.stringify(user));
    set({ user });
  },
  hydrate: () => {
    const token = localStorage.getItem("smartbite-token");
    const rawUser = localStorage.getItem("smartbite-user");
    set({ token, user: rawUser ? JSON.parse(rawUser) : null });
  },
  logout: () => {
    localStorage.removeItem("smartbite-token");
    localStorage.removeItem("smartbite-user");
    set({ token: null, user: null });
  }
}));
