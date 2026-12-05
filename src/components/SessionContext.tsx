import { createContext, useContext } from 'react';
import type { User } from '@supabase/supabase-js';
export const SessionContext = createContext<{ user: User | null; loading: boolean }>({ user: null, loading: true });
export const useSession = () => useContext(SessionContext);
