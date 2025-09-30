import { useLocalStorage } from '@/hooks/useLocalStorage';

export function useUsernameStorage() {
  return useLocalStorage<string | null>('Anonymous', null);
}
