import React, { useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import apiClient from '../api/client';
import { type DocumentListResponse, type ApiResponse } from '../types';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { FileText, Plus, Users, Calendar, ChevronRight, User as UserIcon, Upload } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export const DashboardPage: React.FC = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch documents using TanStack Query
  const { data: response, isLoading, error } = useQuery<ApiResponse<DocumentListResponse>>({
    queryKey: ['documents'],
    queryFn: async () => {
      const res = await apiClient.get('/documents');
      return res.data;
    },
  });

  // Create Document mutation
  const createDocumentMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post('/documents', {
        title: `Untitled Document`,
        content: {},
      });
      return res.data;
    },
    onSuccess: (res) => {
      if (res.success && res.data?.id) {
        toast.success('Document created successfully!');
        queryClient.invalidateQueries({ queryKey: ['documents'] });
        navigate(`/documents/${res.data.id}`);
      }
    },
    onError: (err: any) => {
      const message = err.response?.data?.message || 'Failed to create document';
      toast.error(message);
    },
  });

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

  const handleCreateDocument = () => {
    createDocumentMutation.mutate();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    if (extension !== 'txt' && extension !== 'md') {
      toast.error('Only .txt and .md files are supported');
      return;
    }

    uploadMutation.mutate(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleOpenDocument = (id: string) => {
    navigate(`/documents/${id}`);
  };

  const documentData = response?.data;
  const ownedDocs = documentData?.owned || [];
  const sharedDocs = documentData?.shared || [];

  if (isLoading) {
    return (
      <div className="flex flex-col gap-8 w-full">
        {/* Header skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-zinc-800">
          <div>
            <div className="h-7 w-48 bg-zinc-800 rounded-md animate-pulse" />
            <div className="h-4 w-64 bg-zinc-900 rounded-md mt-2 animate-pulse" />
          </div>
          <div className="flex gap-2">
            <div className="h-10 w-24 bg-zinc-900 rounded-md animate-pulse" />
            <div className="h-10 w-32 bg-zinc-800 rounded-md animate-pulse" />
          </div>
        </div>
        {/* Grid skeleton */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <div className="h-6 w-36 bg-zinc-900 rounded-md animate-pulse" />
            <div className="h-20 bg-zinc-950/40 rounded-lg border border-zinc-850 animate-pulse" />
            <div className="h-20 bg-zinc-950/40 rounded-lg border border-zinc-850 animate-pulse" />
          </div>
          <div className="flex flex-col gap-4">
            <div className="h-6 w-36 bg-zinc-900 rounded-md animate-pulse" />
            <div className="h-20 bg-zinc-950/40 rounded-lg border border-zinc-850 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-900 bg-red-950/10 p-6 text-center text-red-200">
        <p className="font-semibold">Error loading documents</p>
        <p className="text-sm mt-1">Please make sure the backend server is running and try again.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-50 tracking-tight">My Workspace</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Manage your personal and shared text documents.
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <input
            type="file"
            accept=".txt,.md"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            aria-label="Import File Dashboard Selector"
          />
          <Button
            variant="secondary"
            onClick={handleImportClick}
            isLoading={uploadMutation.isPending}
            className="flex items-center gap-2 w-full sm:w-auto"
            aria-label="Import text or markdown file"
          >
            <Upload className="h-4 w-4" />
            <span>Import</span>
          </Button>
          <Button
            onClick={handleCreateDocument}
            isLoading={createDocumentMutation.isPending}
            className="flex items-center gap-2 w-full sm:w-auto"
            aria-label="Create new document"
          >
            <Plus className="h-4 w-4" />
            <span>New Document</span>
          </Button>
        </div>
      </div>

      {/* Grid Layout for Documents */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Owned Documents Section */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 pb-2">
            <FileText className="h-4 w-4 text-zinc-400" />
            <h2 className="text-lg font-medium text-zinc-100">Owned Documents</h2>
            <span className="ml-2 rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300 font-medium">
              {ownedDocs.length}
            </span>
          </div>

          {ownedDocs.length === 0 ? (
            <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed border-zinc-800">
              <FileText className="h-10 w-10 text-zinc-750 mb-3 animate-pulse" />
              <p className="text-sm font-medium text-zinc-400">No documents found</p>
              <p className="text-xs text-zinc-650 mt-1 mb-4">Click "New Document" or "Import" to get started.</p>
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
              {ownedDocs.map((doc) => (
                <motion.div
                  key={doc.id}
                  onClick={() => handleOpenDocument(doc.id)}
                  whileHover={{ y: -2, borderColor: '#3f3f46' }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 p-4 hover:bg-zinc-900/50 transition-colors cursor-pointer group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-zinc-500"
                  tabIndex={0}
                  role="button"
                  aria-label={`Open owned document: ${doc.title}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenDocument(doc.id);
                    }
                  }}
                >
                  <div className="flex flex-col gap-1.5 text-left min-w-0 pr-4">
                    <span className="font-medium text-zinc-200 truncate group-hover:text-zinc-50">
                      {doc.title}
                    </span>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-850 px-2 py-0.5 text-zinc-400 font-medium border border-zinc-800">
                        <UserIcon className="h-3 w-3" />
                        <span>Owner: You</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          Updated {formatDistanceToNow(new Date(doc.updatedAt))} ago
                        </span>
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-zinc-600 group-hover:text-zinc-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Shared Documents Section */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 pb-2">
            <Users className="h-4 w-4 text-zinc-400" />
            <h2 className="text-lg font-medium text-zinc-100">Shared with Me</h2>
            <span className="ml-2 rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300 font-medium">
              {sharedDocs.length}
            </span>
          </div>

          {sharedDocs.length === 0 ? (
            <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed border-zinc-800">
              <Users className="h-10 w-10 text-zinc-750 mb-3 animate-pulse" />
              <p className="text-sm font-medium text-zinc-400">No shared documents</p>
              <p className="text-xs text-zinc-650 mt-1">Documents shared by other users will appear here.</p>
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
              {sharedDocs.map((doc) => (
                <motion.div
                  key={doc.id}
                  onClick={() => handleOpenDocument(doc.id)}
                  whileHover={{ y: -2, borderColor: '#3f3f46' }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 p-4 hover:bg-zinc-900/50 transition-colors cursor-pointer group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-zinc-500"
                  tabIndex={0}
                  role="button"
                  aria-label={`Open shared document: ${doc.title}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenDocument(doc.id);
                    }
                  }}
                >
                  <div className="flex flex-col gap-1.5 text-left min-w-0 pr-4">
                    <span className="font-medium text-zinc-200 truncate group-hover:text-zinc-50">
                      {doc.title}
                    </span>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-850 px-2 py-0.5 text-zinc-400 font-medium border border-zinc-800">
                        <Users className="h-3 w-3" />
                        <span>Shared Access</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          Updated {formatDistanceToNow(new Date(doc.updatedAt))} ago
                        </span>
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-zinc-600 group-hover:text-zinc-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default DashboardPage;
