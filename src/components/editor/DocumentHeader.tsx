import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Share2, Upload, Cloud, CloudOff, RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';
import { ShareModal } from './ShareModal';
import { useAuth } from '../../contexts/AuthContext';
import apiClient from '../../api/client';
import toast from 'react-hot-toast';

interface DocumentHeaderProps {
  documentId: string;
  ownerId: string;
  title: string;
  onTitleChange: (newTitle: string) => void;
  saveStatus: 'saving' | 'saved' | 'error';
}

export const DocumentHeader: React.FC<DocumentHeaderProps> = ({
  documentId,
  ownerId,
  title,
  onTitleChange,
  saveStatus,
}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  const [isShareOpen, setIsShareOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isOwner = user?.id === ownerId;

  // File Upload Mutation
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);

      const res = await apiClient.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return res.data;
    },
    onSuccess: (res) => {
      if (res.success && res.data?.id) {
        toast.success('Document imported successfully!');
        queryClient.invalidateQueries({ queryKey: ['documents'] });
        navigate(`/documents/${res.data.id}`);
      }
    },
    onError: (err: any) => {
      const message = err.response?.data?.message || 'Failed to import file';
      toast.error(message);
    },
  });

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate extension
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (extension !== 'txt' && extension !== 'md') {
      toast.error('Only .txt and .md files are supported');
      return;
    }

    uploadMutation.mutate(file);
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 bg-zinc-950 px-6 py-4 text-zinc-100 w-full">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          {/* Back Button */}
          <button
            onClick={() => navigate('/')}
            className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors cursor-pointer focus:ring-1 focus:ring-zinc-500"
            title="Back to Dashboard"
            aria-label="Go back to dashboard"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          {/* Editable Title */}
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="bg-transparent border-0 font-semibold text-lg text-zinc-50 focus:ring-1 focus:ring-zinc-800 focus:outline-hidden p-1.5 rounded-md min-w-0 flex-1 truncate placeholder-zinc-700 focus:bg-zinc-900/40"
            placeholder="Untitled Document"
            aria-label="Document Title"
          />

          {/* Save Status Indicator */}
          <div className="flex items-center gap-1.5 text-xs font-medium shrink-0">
            {saveStatus === 'saving' && (
              <span className="flex items-center gap-1 text-zinc-400">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>Saving...</span>
              </span>
            )}
            {saveStatus === 'saved' && (
              <span className="flex items-center gap-1 text-green-500">
                <Cloud className="h-3.5 w-3.5" />
                <span>Saved</span>
              </span>
            )}
            {saveStatus === 'error' && (
              <span className="flex items-center gap-1 text-red-500">
                <CloudOff className="h-3.5 w-3.5" />
                <span>Error saving</span>
              </span>
            )}
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <input
            type="file"
            accept=".txt,.md"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            aria-label="Import File Selector"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={handleImportClick}
            isLoading={uploadMutation.isPending}
            className="flex items-center gap-1.5"
            aria-label="Import document file"
          >
            <Upload className="h-4 w-4" />
            <span className="hidden sm:inline">Import</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsShareOpen(true)}
            disabled={!isOwner}
            className="flex items-center gap-1.5 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-zinc-400"
            title={isOwner ? 'Share document' : 'Only the owner can share this document'}
            aria-label="Share document access"
          >
            <Share2 className="h-4 w-4" />
            <span className="hidden sm:inline">Share</span>
          </Button>
        </div>
      </header>

      {/* Sharing Modal */}
      {isShareOpen && (
        <ShareModal
          documentId={documentId}
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
        />
      )}
    </>
  );
};
