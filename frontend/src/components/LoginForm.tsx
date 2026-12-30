// components/LoginForm.tsx
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageProvider';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';

export function LoginForm() {
  const router = useRouter();
  const { language } = useLanguage();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const role = localStorage.getItem('userRole') || 'USER';
      redirectBasedOnRole(role);
    }
  }, []);

  const t = (key: string) => {
    const map: Record<string, { en: string; am: string }> = {
      'title': { en: 'Welcome Back', am: 'እንኳን ደህና መጡ' },
      'subtitle': { en: 'Login to your account', am: 'ወደ መለያዎ ይግቡ' },
      'email': { en: 'Email', am: 'ኢሜል' },
      'emailPlaceholder': { en: 'you@example.com', am: 'እርስዎ@ምሳሌ.ኮም' },
      'password': { en: 'Password', am: 'የይለፍ ቃል' },
      'passwordPlaceholder': { en: 'Enter your password', am: 'የይለፍ ቃልዎን ያስገቡ' },
      'forgotPassword': { en: 'Forgot password?', am: 'የይለፍ ቃል ረሱ?' },
      'login': { en: 'Login', am: 'ግባ' },
      'loggingIn': { en: 'Logging in...', am: 'በመግባት ላይ...' },
      'noAccount': { en: "Don't have an account?", am: 'መለያ የለዎትም?' },
      'register': { en: 'Register', am: 'ይመዝገቡ' },
      'backHome': { en: 'Back to Home', am: 'ወደ መነሻ ተመለስ' },
      'errEmail': { en: 'Email is required', am: 'ኢሜል ያስፈልጋል' },
      'errEmailInvalid': { en: 'Valid email required', am: 'ትክክለኛ ኢሜል ያስፈልጋል' },
      'errPassword': { en: 'Password is required', am: 'የይለፍ ቃል ያስፈልጋል' },
      'errPasswordMin': { en: 'Password must be at least 6 characters', am: 'የይለፍ ቃል ቢያንስ 6 ቁምፊዎች መሆን አለበት' },
      'loginSuccess': { en: 'Login successful! 🎉', am: 'መግባት ተሳክቷል! 🎉' },
      'loginError': { en: 'Invalid email or password', am: 'የተሳሳተ ኢሜል ወይም የይለፍ ቃል' },
    };
    return map[key]?.[language as 'en' | 'am'] || key;
  };

  const isAm = language === 'am';

  const redirectBasedOnRole = (role: string) => {
    const normalizedRole = role.toUpperCase().trim();
    if (normalizedRole === 'ADMIN' || normalizedRole === 'SUPER_ADMIN') {
      setTimeout(() => window.location.href = '/admin/dashboard', 500);
      return;
    }
    setTimeout(() => window.location.href = '/', 500);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.email.trim()) e.email = t('errEmail');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = t('errEmailInvalid');
    if (!formData.password) e.password = t('errPassword');
    else if (formData.password.length < 6) e.password = t('errPasswordMin');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    setErrors({});
    try {
      const response: any = await api.post('/auth/login', {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      }, false);

      let token = null;
      let user = null;
      let role = 'USER';
      if (response) {
        if (response.data) {
          token = response.data.token;
          user = response.data.user;
          if (user?.role) role = user.role;
        }
        if (!token && response.token) {
          token = response.token;
          user = response.user || response;
          if (user?.role) role = user.role;
        }
        if (!token && response.data?.data?.token) {
          token = response.data.data.token;
          user = response.data.data.user || response.data.data;
          if (user?.role) role = user.role;
        }
        if (!token && response.success && response.data) {
          token = response.data.token;
          user = response.data.user;
          if (user?.role) role = user.role;
        }
      }

      if (token) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user || { role: role }));
        localStorage.setItem('userRole', role);
        localStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('token', token);
        sessionStorage.setItem('userRole', role);
        sessionStorage.setItem('isLoggedIn', 'true');
        toast.success(t('loginSuccess'));
        redirectBasedOnRole(role);
      } else {
        toast.error('Login failed: No token received from server');
        setErrors({ submit: 'No token received from server. Please try again.' });
      }
    } catch (error: any) {
      let errorMsg = t('loginError');
      if (error?.response?.status === 401) errorMsg = 'Invalid email or password. Please try again.';
      else if (error?.response?.status === 404) errorMsg = 'User not found. Please check your email.';
      else if (error?.message) errorMsg = error.message;
      toast.error(errorMsg);
      setErrors({ submit: errorMsg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  return (
    <div className="w-full max-w-sm">
      <Card className="p-4">
        <CardContent className="p-0 space-y-2">
          <Link href="/" className="inline-flex items-center gap-1 text-muted-foreground hover:text-[#0F766E] text-xs font-medium transition-colors">
            <ArrowLeft className="w-3 h-3" />{t('backHome')}
          </Link>

          <div className="text-center mb-3">
            <div className="flex justify-center mb-2">
              <Image
                src="/llogo.jpg"
                alt="Adinas General Hospital"
                width={170}
                height={115}
                className="h-16 w-auto object-contain"
                priority
              />
            </div>
            <h2 className={`text-base font-bold text-[#0F766E] ${isAm ? 'font-medium' : ''}`}>{t('title')}</h2>
            <p className={`text-[10px] text-muted-foreground ${isAm ? 'font-medium' : ''}`}>{t('subtitle')}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2">
            <div className="space-y-1">
              <Label htmlFor="email" className={`text-[10px] font-semibold ${isAm ? 'font-medium' : ''}`}>{t('email')}</Label>
              <div className="relative">
                <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`pl-8 ${errors.email ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                  placeholder={t('emailPlaceholder')}
                  dir="ltr"
                />
              </div>
              {errors.email && <p className={`text-[9px] text-destructive ${isAm ? 'font-medium' : ''}`}>{errors.email}</p>}
            </div>

            <div className="space-y-1">
              <Label htmlFor="password" className={`text-[10px] font-semibold ${isAm ? 'font-medium' : ''}`}>{t('password')}</Label>
              <div className="relative">
                <Lock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`pl-8 pr-8 ${errors.password ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                  placeholder={t('passwordPlaceholder')}
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              {errors.password && <p className={`text-[9px] text-destructive ${isAm ? 'font-medium' : ''}`}>{errors.password}</p>}
            </div>

            <div className="text-right">
              <Link href="/forgot-password" className={`text-[10px] text-[#0F766E] hover:text-[#115E59] hover:underline ${isAm ? 'font-medium' : ''}`}>
                {t('forgotPassword')}
              </Link>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className={`w-full ${isAm ? 'font-medium' : ''}`}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-3.5 w-3.5 text-white inline mr-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {t('loggingIn')}
                </>
              ) : (
                <>
                  {t('login')}
                  <ArrowRight className="w-3.5 h-3.5 inline" />
                </>
              )}
            </Button>

            <p className={`text-center text-[10px] text-muted-foreground ${isAm ? 'font-medium' : ''}`}>
              {t('noAccount')}{' '}
              <Link href="/register" className="text-[#0F766E] hover:text-[#115E59] font-semibold hover:underline transition-colors">
                {t('register')}
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
