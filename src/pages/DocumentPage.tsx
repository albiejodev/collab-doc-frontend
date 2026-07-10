import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import apiClient from '../api/client';
import { type ApiResponse, type Document } from '../types';
import { DocumentHeader } from '../components/editor/DocumentHeader';
import { EditorToolbar } from '../components/editor/EditorToolbar';
import { EditorContent } from '../components/editor/EditorContent';
import { Button } from '../components/ui/Button';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export const DocumentPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [lastSaved, setLastSaved] = useState<{ title: string; contentStr: string }>({
    title: '',
    contentStr: '',
  });

  // Fetch document details
  const { data: response, isLoading, error } = useQuery<ApiResponse<Document>>({
    queryKey: ['document', id],
    queryFn: async () => {
      const res = await apiClient.get(`/documents/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const documentData = response?.data;

  // Initialize TipTap Editor
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({
        placeholder: 'Write something amazing here...',
      }),
    ],
    // Empty content by default, set once documentData is ready
    content: null,
  }, [isLoading]); // Recreate or initialize when loading finishes

  // Sync title and content from server load
  useEffect(() => {
    if (documentData && editor) {
      setTitle(documentData.title);
      editor.commands.setContent(documentData.content);
      setLastSaved({
        title: documentData.title,
        contentStr: JSON.stringify(documentData.content),
      });
      setSaveStatus('saved');
    }
  }, [documentData, editor]);

  // Document Auto-Save mutation
  const updateMutation = useMutation({
    mutationFn: async (payload: { title: string; content: any }) => {
      const res = await apiClient.patch(`/documents/${id}`, payload);
      return res.data;
    },
    onSuccess: () => {
      // Invalidate dashboard listings
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  // Debounced Auto-Save Logic
  useEffect(() => {
    if (!editor || isLoading || !documentData) return;

    const currentTitle = title;
    const currentContent = editor.getJSON();
    const currentContentStr = JSON.stringify(currentContent);

    // Skip saving on initial load matching database content
    if (
      currentTitle === documentData.title &&
      JSON.stringify(documentData.content) === currentContentStr
    ) {
      return;
    }

    // Skip saving if it matches what we already successfully saved
    if (
      currentTitle === lastSaved.title &&
      currentContentStr === lastSaved.contentStr
    ) {
      return;
    }

    // Update status to saving
    setSaveStatus('saving');

    const delay = setTimeout(async () => {
      try {
        await updateMutation.mutateAsync({
          title: currentTitle,
          content: currentContent,
        });
        setLastSaved({ title: currentTitle, contentStr: currentContentStr });
        setSaveStatus('saved');
      } catch {
        setSaveStatus('error');
      }
    }, 800);

    return () => clearTimeout(delay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, editor?.state.doc, documentData]);

  // Ctrl+S Immediate Save shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        
        if (!editor || isLoading || !documentData) return;

        const currentTitle = title;
        const currentContent = editor.getJSON();
        const currentContentStr = JSON.stringify(currentContent);

        // Skip if nothing changed from last saved state
        if (
          currentTitle === lastSaved.title &&
          currentContentStr === lastSaved.contentStr
        ) {
          return;
        }

        setSaveStatus('saving');
        updateMutation.mutate({
          title: currentTitle,
          content: currentContent,
        }, {
          onSuccess: () => {
            setLastSaved({ title: currentTitle, contentStr: currentContentStr });
            setSaveStatus('saved');
            toast.success('Document saved immediately');
          },
          onError: () => {
            setSaveStatus('error');
          }
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [title, editor, isLoading, documentData, lastSaved, updateMutation]);

  // Network connection status listeners
  useEffect(() => {
    const handleOffline = () => {
      toast.error('You are currently offline. Changes may not be saved.', {
        id: 'network-offline',
        duration: 5000,
      });
    };
    const handleOnline = () => {
      toast.success('Connection restored. Back online.', {
        id: 'network-online',
      });
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full flex-col bg-zinc-950 text-zinc-100 animate-pulse">
        {/* Skeleton Header */}
        <div className="h-16 border-b border-zinc-800 bg-zinc-950 flex items-center justify-between px-6">
          <div className="h-5 w-40 bg-zinc-800 rounded-md" />
          <div className="flex gap-2">
            <div className="h-8 w-20 bg-zinc-800 rounded-md" />
            <div className="h-8 w-20 bg-zinc-800 rounded-md" />
          </div>
        </div>
        {/* Skeleton Toolbar */}
        <div className="h-10 border-b border-zinc-800 bg-zinc-950 px-6" />
        {/* Skeleton Editor Surface */}
        <div className="flex-1 bg-zinc-900 px-4 py-8 flex justify-center w-full">
          <div className="w-full max-w-3xl bg-zinc-800/10 h-[800px] rounded-md p-16 border border-zinc-800" />
        </div>
      </div>
    );
  }

  if (error || !documentData) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-zinc-950 px-4 text-zinc-100">
        <div className="flex flex-col items-center gap-4 text-center max-w-sm">
          <AlertCircle className="h-12 w-12 text-red-500" />
          <h1 className="text-xl font-semibold text-zinc-100">Document Not Found</h1>
          <p className="text-sm text-zinc-500">
            Could not fetch the document. It may have been deleted, or you don't have access.
          </p>
          <Link to="/" className="w-full mt-2">
            <Button variant="secondary" className="w-full flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-zinc-950 text-zinc-100">
      <DocumentHeader
        documentId={documentData.id}
        ownerId={documentData.ownerId}
        title={title}
        onTitleChange={setTitle}
        saveStatus={saveStatus}
      />
      <EditorToolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
};
