import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../api/client';
import { type ApiResponse, type User } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { X, UserMinus, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

const shareSchema = z.object({
  email: z.string().email('Invalid email address').min(1, 'Email is required'),
});

type ShareFields = z.infer<typeof shareSchema>;

interface ShareModalProps {
  documentId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ documentId, isOpen, onClose }) => {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ShareFields>({
    resolver: zodResolver(shareSchema),
  });

  // Fetch users with access
  const { data: response, isLoading } = useQuery<ApiResponse<User[]>>({
    queryKey: ['shared-users', documentId],
    queryFn: async () => {
      const res = await apiClient.get(`/documents/${documentId}/shared-users`);
      return res.data;
    },
    enabled: isOpen && !!documentId,
  });

  const sharedUsers = response?.data || [];

  // Share document mutation
  const shareMutation = useMutation({
    mutationFn: async (data: ShareFields) => {
      const res = await apiClient.post(`/documents/${documentId}/share`, data);
      return res.data;
    },
    onSuccess: (res) => {
      if (res.success) {
        toast.success(res.message || 'Document shared successfully');
        reset();
        queryClient.invalidateQueries({ queryKey: ['shared-users', documentId] });
        queryClient.invalidateQueries({ queryKey: ['documents'] });
      }
    },
    onError: (err: any) => {
      const message = err.response?.data?.message || 'Failed to share document';
      toast.error(message);
    },
  });

  // Remove access mutation
  const unshareMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiClient.delete(`/documents/${documentId}/share/${userId}`);
      return res.data;
    },
    onSuccess: (res) => {
      if (res.success) {
        toast.success(res.message || 'Access removed');
        queryClient.invalidateQueries({ queryKey: ['shared-users', documentId] });
        queryClient.invalidateQueries({ queryKey: ['documents'] });
      }
    },
    onError: (err: any) => {
      const message = err.response?.data?.message || 'Failed to remove access';
      toast.error(message);
    },
  });

  // Listen for Escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const onShareSubmit = (data: ShareFields) => {
    shareMutation.mutate(data);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="w-full max-w-md rounded-lg border border-zinc-800 bg-zinc-900 p-6 text-zinc-100 shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-md p-1 text-zinc-400 hover:bg-zinc-850 hover:text-zinc-100 transition-colors focus:outline-hidden focus:ring-2 focus:ring-zinc-500 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        <h3 id="modal-title" className="text-lg font-semibold text-zinc-50 flex items-center gap-2">
          <Shield className="h-5 w-5 text-zinc-400" />
          <span>Share Document</span>
        </h3>

        {/* Share form */}
        <form onSubmit={handleSubmit(onShareSubmit)} className="mt-4 flex gap-2 items-end">
          <div className="flex-1">
            <Input
              type="email"
              label="User Email Address"
              placeholder="user@example.com"
              error={errors.email?.message}
              {...register('email')}
            />
          </div>
          <Button
            type="submit"
            isLoading={shareMutation.isPending}
            className="h-10 px-4 mb-[1px]"
            aria-label="Add user to document access list"
          >
            Add
          </Button>
        </form>

        {/* Users list */}
        <div className="mt-6">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 pb-2 border-b border-zinc-800">
            People with access
          </h4>

          {isLoading ? (
            <div className="py-8 flex justify-center">
              <span className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-300" />
            </div>
          ) : sharedUsers.length === 0 ? (
            <p className="mt-4 text-center text-sm text-zinc-500">
              This document is not shared with anyone yet.
            </p>
          ) : (
            <div className="mt-3 flex flex-col gap-3 max-h-60 overflow-y-auto pr-1">
              {sharedUsers.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between rounded-md border border-zinc-800 bg-zinc-950 p-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    <div className="h-8 w-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-semibold text-zinc-200 uppercase select-none shrink-0">
                      {user.name.charAt(0)}
                    </div>
                    <div className="flex flex-col text-left min-w-0">
                      <span className="text-sm font-medium text-zinc-200 truncate">{user.name}</span>
                      <span className="text-xs text-zinc-500 truncate">{user.email}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => unshareMutation.mutate(user.id)}
                    disabled={unshareMutation.isPending}
                    className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-900 hover:text-red-400 transition-colors focus:outline-hidden focus:ring-1 focus:ring-red-500 disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
                    title={`Remove access for ${user.name}`}
                    aria-label={`Remove access for ${user.name}`}
                  >
                    <UserMinus className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
