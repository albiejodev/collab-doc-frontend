import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginFields } from '../features/auth/auth.schema';
import { useAuth } from '../contexts/AuthContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import apiClient from '../api/client';
import toast from 'react-hot-toast';
import { FileText } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFields) => {
    setIsSubmitting(true);
    try {
      const response = await apiClient.post('/auth/login', data);
      
      if (response.data.success) {
        login(response.data.data);
        toast.success('Login successful!');
        navigate('/');
      } else {
        toast.error(response.data.message || 'Authentication failed');
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Invalid email or password';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-zinc-950 px-4 text-zinc-100">
      <div className="w-full max-w-md flex flex-col gap-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex items-center gap-2 font-bold text-2xl text-zinc-50">
            <FileText className="h-6 w-6 text-zinc-100" />
            <span>CollabEdit</span>
          </div>
          <p className="text-sm text-zinc-500">
            Collaborate on documents in real-time.
          </p>
        </div>

        {/* Login Form Card */}
        <Card className="border-zinc-800 bg-zinc-900/40 p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold text-zinc-100">Welcome back</h2>
              <p className="text-xs text-zinc-500">Sign in to your account to continue</p>
            </div>

            <Input
              type="email"
              label="Email Address"
              placeholder="alice@example.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              type="password"
              label="Password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            <Button
              type="submit"
              className="w-full mt-2"
              isLoading={isSubmitting}
            >
              Sign In
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};
