import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Eye, EyeOff, Info, ShieldAlert } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { INDIAN_STATES, LANGUAGES } from '@/utils/helpers';
import { SUPPORTED_TRADES } from '@/data/mockQualifications';
import { getDefaultRouteForRole } from '@/services/authService';
import { TradeName } from '@/types';

const registerSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  mobile: z
    .string()
    .regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  state: z.string().min(2, 'Please select your state'),
  district: z.string().min(2, 'Please enter your district'),
  preferredLanguage: z.string().min(2, 'Select a preferred language'),
  role: z.enum(['worker', 'assessor']),
  primaryTrade: z.string().optional(),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const { register: registerUser, addToast } = useApp();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'worker',
      state: 'Rajasthan',
      preferredLanguage: 'Hindi (हिन्दी)',
      primaryTrade: 'Electrician',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = (values: RegisterFormValues) => {
    setFormError(null);
    const res = registerUser({
      fullName: values.fullName,
      mobile: values.mobile,
      email: values.email,
      password: values.password,
      state: values.state,
      district: values.district,
      preferredLanguage: values.preferredLanguage,
      role: values.role,
      primaryTrade: values.primaryTrade as TradeName,
    });
    if (!res.ok) {
      setFormError(res.error);
      addToast({ title: 'Registration Error', description: res.error, variant: 'error' });
      return;
    }
    navigate(getDefaultRouteForRole(res.user.role));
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
            <Link to="/login">
              <Button variant="outline" size="sm">Sign In</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6">
        <Card className="border-slate-200 shadow-elevated">
          <CardHeader>
            <CardTitle className="text-xl">Create SkillSet AI Account</CardTitle>
            <CardDescription>
              Register as a Skilled Worker / Candidate or Accredited Assessor.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {formError && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Role Selector */}
              <div>
                <Label>Select Role</Label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="cursor-pointer">
                    <input type="radio" value="worker" {...register('role')} className="peer sr-only" />
                    <div className="rounded-xl border border-slate-200 p-3 peer-checked:border-[#2563EB] peer-checked:bg-blue-50/60">
                      <p className="text-sm font-bold text-[#142B4A]">Worker / Candidate</p>
                      <p className="text-xs text-slate-500">Declare experience &amp; get assessed</p>
                    </div>
                  </label>
                  <label className="cursor-pointer">
                    <input type="radio" value="assessor" {...register('role')} className="peer sr-only" />
                    <div className="rounded-xl border border-slate-200 p-3 peer-checked:border-[#0D9488] peer-checked:bg-teal-50/60">
                      <p className="text-sm font-bold text-[#142B4A]">Assessor / Evaluator</p>
                      <p className="text-xs text-slate-500">Verify evidence &amp; score tasks</p>
                    </div>
                  </label>
                </div>
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Info className="h-3.5 w-3.5 text-slate-400" />
                  Administrator access is restricted and available via demo credentials on the Login page.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" placeholder="e.g., Ramesh Kumar" {...register('fullName')} />
                  {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>}
                </div>

                <div>
                  <Label htmlFor="mobile">Mobile Number</Label>
                  <Input id="mobile" placeholder="e.g., 9828111402" {...register('mobile')} />
                  {errors.mobile && <p className="mt-1 text-xs text-red-600">{errors.mobile.message}</p>}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" placeholder="name@example.com" {...register('email')} />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
                </div>

                <div>
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Minimum 6 characters"
                      className="pr-10"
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
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="state">State</Label>
                  <Select id="state" {...register('state')}>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </Select>
                  {errors.state && <p className="mt-1 text-xs text-red-600">{errors.state.message}</p>}
                </div>

                <div>
                  <Label htmlFor="district">District</Label>
                  <Input id="district" placeholder="e.g., Jaipur" {...register('district')} />
                  {errors.district && <p className="mt-1 text-xs text-red-600">{errors.district.message}</p>}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="preferredLanguage">Preferred Language</Label>
                  <Select id="preferredLanguage" {...register('preferredLanguage')}>
                    {LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </Select>
                  {errors.preferredLanguage && (
                    <p className="mt-1 text-xs text-red-600">{errors.preferredLanguage.message}</p>
                  )}
                </div>

                {selectedRole === 'worker' && (
                  <div>
                    <Label htmlFor="primaryTrade">Primary Trade</Label>
                    <Select id="primaryTrade" {...register('primaryTrade')}>
                      {SUPPORTED_TRADES.map((t) => (
                        <option key={t.id} value={t.name}>{t.name}</option>
                      ))}
                    </Select>
                  </div>
                )}
              </div>

              <Button type="submit" variant="secondary" className="w-full" disabled={isSubmitting}>
                Register &amp; Continue to Dashboard
              </Button>
            </form>

            <p className="mt-4 text-center text-xs text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
                Sign in here
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
