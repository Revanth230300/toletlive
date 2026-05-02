import { createContext, useContext, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";
import {
  useGetShortlist,
  useToggleShortlist,
  getGetShortlistQueryKey,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

interface ShortlistContextValue {
  ids: Set<number>;
  isLoading: boolean;
  toggle: (propertyId: number) => void;
  isShortlisted: (propertyId: number) => boolean;
}

const ShortlistContext = createContext<ShortlistContextValue>({
  ids: new Set(),
  isLoading: false,
  toggle: () => {},
  isShortlisted: () => false,
});

export function ShortlistProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useGetShortlist({
    query: {
      queryKey: getGetShortlistQueryKey(),
      enabled: !!isSignedIn,
      retry: false,
    },
  });

  const { mutate } = useToggleShortlist({
    mutation: {
      onMutate: async (variables) => {
        const propertyId = parseInt(String(variables.id), 10);
        const qKey = getGetShortlistQueryKey();
        await queryClient.cancelQueries({ queryKey: qKey });
        const prev = queryClient.getQueryData<{ propertyIds: number[] }>(qKey);
        queryClient.setQueryData<{ propertyIds: number[] }>(qKey, (old) => {
          const current = old?.propertyIds ?? [];
          const isIn = current.includes(propertyId);
          return { propertyIds: isIn ? current.filter((id) => id !== propertyId) : [...current, propertyId] };
        });
        return { prev };
      },
      onError: (_err, _vars, context) => {
        if (context?.prev) {
          queryClient.setQueryData(getGetShortlistQueryKey(), context.prev);
        }
        toast({ title: "Something went wrong", description: "Could not update shortlist.", variant: "destructive" });
      },
      onSettled: () => {
        queryClient.invalidateQueries({ queryKey: getGetShortlistQueryKey() });
      },
    },
  });

  const ids = new Set(data?.propertyIds ?? []);

  const toggle = useCallback(
    (propertyId: number) => {
      mutate({ id: propertyId });
    },
    [mutate],
  );

  const isShortlisted = useCallback((propertyId: number) => ids.has(propertyId), [ids]);

  return (
    <ShortlistContext.Provider value={{ ids, isLoading, toggle, isShortlisted }}>
      {children}
    </ShortlistContext.Provider>
  );
}

export function useShortlist() {
  return useContext(ShortlistContext);
}
