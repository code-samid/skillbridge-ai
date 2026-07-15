"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { IMessage } from "@/types";

interface ThreadSummary {
  _id: string;
  lastMessage: IMessage;
  unreadCount: number;
  otherUser: { _id: string; name: string; avatarUrl?: string };
}

export function useConversationThreads() {
  return useQuery({
    queryKey: ["messages", "threads"],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: true; data: { threads: ThreadSummary[] } }>(
        "/messages"
      );
      return data.data.threads;
    },
    refetchInterval: 15000,
  });
}

export function useConversation(withUserId: string | undefined) {
  return useQuery({
    queryKey: ["messages", "thread", withUserId],
    queryFn: async () => {
      const { data } = await apiClient.get<{ success: true; data: { messages: IMessage[] } }>(
        "/messages",
        { params: { with: withUserId } }
      );
      return data.data.messages;
    },
    enabled: !!withUserId,
    refetchInterval: 5000,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { recipient: string; content: string }) => {
      const { data } = await apiClient.post("/messages", input);
      return data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["messages", "thread", variables.recipient] });
      queryClient.invalidateQueries({ queryKey: ["messages", "threads"] });
    },
  });
}
