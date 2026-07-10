import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { AlertCircle } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-zinc-950 px-4 text-zinc-100">
      <div className="flex flex-col items-center gap-4 text-center max-w-sm">
        <AlertCircle className="h-12 w-12 text-zinc-500" />
        <h1 className="text-2xl font-bold text-zinc-100">404 - Page Not Found</h1>
        <p className="text-sm text-zinc-500">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="w-full mt-2">
          <Button className="w-full">
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};
