import React from 'react';
import { EditorContent as TipTapEditorContent, type Editor } from '@tiptap/react';

interface EditorContentProps {
  editor: Editor | null;
}

export const EditorContent: React.FC<EditorContentProps> = ({ editor }) => {
  if (!editor) {
    return null;
  }

  return (
    <div className="flex-1 bg-zinc-900 overflow-y-auto px-4 py-8 flex justify-center w-full">
      <div className="w-full max-w-3xl bg-white text-zinc-900 shadow-2xl min-h-[800px] p-12 md:p-16 rounded-md border border-zinc-200 prose prose-zinc max-w-none">
        <TipTapEditorContent editor={editor} />
      </div>
    </div>
  );
};
