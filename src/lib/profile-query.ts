import { queryOptions } from '@tanstack/react-query';
import { getProfile } from './profile.functions';
export const profileQuery = (userId: string) => queryOptions({ queryKey: ['profile', userId], queryFn: () => getProfile(), staleTime: 60000 });
