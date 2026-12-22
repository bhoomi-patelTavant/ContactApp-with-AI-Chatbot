import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UserRoleStore {
  userDetails: {
    username?: string;
    email?: string;
    userRole?: string;
    userId?: number;
  };
  profilePhoto?: string | null;
  setProfilePhoto: ( profilePhoto?: string | null ) => void;
  setUserDetails: (details: {
    username?: string;
    email?: string;
    userRole?: string;
    userId?: number;
  }) => void;
};

export const useRoleStore = create<UserRoleStore>()(
  persist(
    (set) => ({
      userDetails: {
        username: "",
        email: "",
        userRole: "",
        userId: 0,
        profilePhoto: null
      },
      profilePhoto: null,
      setProfilePhoto: (profilePhoto) => set({ profilePhoto }),
      setUserDetails: (details) => set({ userDetails: details })
    }),
    { name: "user-role" }
  )
);
