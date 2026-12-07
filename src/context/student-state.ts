import { createContext, useContext } from "react";
import type { User } from "@supabase/supabase-js";

export interface StudentContextValue {
  user: User | null;
  loading: boolean;
  configured: boolean;
  isRecovery: boolean;
  signOut: () => Promise<void>;
}

export const StudentContext = createContext<StudentContextValue>({
  user: null,
  loading: true,
  configured: false,
  isRecovery: false,
  signOut: async () => {},
});

export const useStudent = () => useContext(StudentContext);
