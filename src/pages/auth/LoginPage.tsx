import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, KeyRound, Lock, Mail, ShieldAlert, ArrowLeft } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/context/AppContext';
import { DEMO_CREDENTIALS, getDefaultRouteForRole } from '@/services/authService';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const { login, addToast } = useApp();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'ramesh.kumar@skillset.demo',
      password: 'Worker@123',
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    setAuthError(null);
    const result = login(values.email, values.password);
    if (!result.ok) {
      setAuthError(result.error);
      addToast({ title: 'Sign in failed', description: result.error, variant: 'error' });
      return;
    }
    navigate(getDefaultRouteForRole(result.user.role));
  };

  const applyDemo = (email: string, password: string) => {
    setAuthError(null);
    setValue('email', email);
    setValue('password', password);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#142B4A]">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <Link to="/register">
              <Button variant="outline" size="sm">Create Account</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-10 sm:px-6">
        <div className="grid w-full gap-8 lg:grid-cols-12">
          {/* Login Form */}
          <Card className="lg:col-span-6 border-slate-200 shadow-elevated">
            <CardHeader>
              <CardTitle className="text-xl">Sign in to SkillSet AI</CardTitle>
              <CardDescription>
                Access your Worker, Assessor, or Administrator RPL workspace.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {authError && (
                <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="email"
                      type="email"
                      className="pl-9"
                      placeholder="you@skillset.demo"
                      {...register('email')}
                    />
                  </div>
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
                </div>

                <div>
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      className="pl-9 pr-10"
                      placeholder="Enter password"
                      {...register('password')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
                </div>

                <Button type="submit" variant="default" className="w-full" disabled={isSubmitting}>
                  Sign In to Dashboard
                </Button>
              </form>

              <p className="mt-5 text-center text-xs text-slate-600">
                New worker or assessor?{' '}
                <Link to="/register" className="font-semibold text-[#2563EB] hover:underline">
                  Register here
                </Link>
              </p>
            </CardContent>
          </Card>

          {/* Documented Demo Credentials */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
              <div className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-[#0D9488]" />
                <h2 className="text-base font-bold text-[#142B4A]">Documented Demo Credentials</h2>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Click any role card below to auto-fill the login form for quick evaluation.
              </p>

              <div className="mt-4 space-y-3">
                {DEMO_CREDENTIALS.map((cred) => (
                  <div
                    key={cred.role}
                    onClick={() => applyDemo(cred.email, cred.password)}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 transition-all hover:border-[#2563EB] hover:bg-blue-50/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#142B4A]">{cred.label}</span>
                      <Badge variant={cred.role === 'admin' ? 'warning' : cred.role === 'assessor' ? 'teal' : 'royal'}>
                        Click to Fill
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-700">{cred.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{cred.note}</p>
                    <div className="mt-2 flex flex-wrap gap-3 text-[11px] font-mono text-slate-700 bg-white rounded-md border border-slate-200 px-2.5 py-1.5">
                      <span>Email: <strong>{cred.email}</strong></span>
                      <span>Pass: <strong>{cred.password}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
