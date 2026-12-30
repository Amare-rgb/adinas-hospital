// app/admin/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeProvider';
import { getStoredAdmin } from '@/lib/auth';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Activity,
  CalendarDays,
  Star,
  Clock,
  ArrowRight,
} from 'lucide-react';

// Types
interface DashboardStats {
  overview: {
    totalAppointments: number;
    todayAppointments: number;
    upcomingAppointments: number;
    totalDoctors: number;
    totalDepartments?: number;
    totalServices: number;
    totalUsers: number;
    pendingContacts: number;
    totalNews: number;
  };
  appointmentsByStatus: {
    [key: string]: number;
  };
  recentAppointments: Array<{
    id: string;
    date: string;
    status: string;
    doctor: { name: string; specialization: string } | null;
    service: { name: string } | null;
    patientName: string;
  }>;
  reviews: {
    totalReviews: number;
    averageRating: number;
  };
  location?: string;
}

interface ChartDataItem {
  month?: string;
  role?: string;
  appointments?: number;
  completed?: number;
  cancelled?: number;
  count?: number;
}

interface DashboardData {
  stats: DashboardStats;
  appointmentsChart: ChartDataItem[];
  usersChart: ChartDataItem[];
}

const emptyStats: DashboardStats = {
  overview: {
    totalAppointments: 0,
    todayAppointments: 0,
    upcomingAppointments: 0,
    totalDoctors: 0,
    totalDepartments: 0,
    totalServices: 0,
    totalUsers: 0,
    pendingContacts: 0,
    totalNews: 0,
  },
  appointmentsByStatus: {},
  recentAppointments: [],
  reviews: {
    totalReviews: 0,
    averageRating: 0,
  },
  location: 'Adinas General Hospital',
};

export default function AdminDashboardPage() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [adminInfo, setAdminInfo] = useState<{ name?: string; email?: string; role?: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('userRole');

    if (!token) {
      router.push('/admin/login');
      return;
    }

    if (userRole?.toUpperCase() !== 'ADMIN' && userRole?.toUpperCase() !== 'SUPER_ADMIN') {
      router.push('/');
      return;
    }

    const stored = getStoredAdmin();
    if (stored) {
      setAdminInfo({ name: stored.name, email: stored.email, role: stored.role });
    }
  }, [router]);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedPeriod]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

      const [statsResponse, chartResponse, usersResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/dashboard/stats`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }),
        fetch(`${API_BASE_URL}/api/dashboard/appointments-chart?period=${selectedPeriod}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }),
        fetch(`${API_BASE_URL}/api/dashboard/users-chart`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }),
      ]);

      const statsData = await statsResponse.json();
      const chartData = await chartResponse.json();
      const usersData = await usersResponse.json();

      const stats = statsData.success ? statsData.data : statsData;
      const appointmentsChart = chartData.success ? chartData.data : chartData || [];
      const usersChart = usersData.success ? usersData.data : usersData || [];

      setData({
        stats: stats || emptyStats,
        appointmentsChart: Array.isArray(appointmentsChart) ? appointmentsChart : [],
        usersChart: Array.isArray(usersChart) ? usersChart : [],
      });
    } catch (err: any) {
      console.error('Dashboard data error:', err);
      setError(err.message || 'Failed to load dashboard data');
      setData({ stats: emptyStats, appointmentsChart: [], usersChart: [] });
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={`star-${i}`} className="text-warning">★</span>);
    }
    if (hasHalfStar) {
      stars.push(<span key="half-star" className="text-warning">★</span>);
    }
    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className="text-muted-foreground opacity-40">★</span>);
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="clinical-surface flex min-h-[60vh] items-center justify-center">
        <div className="clinical-card flex items-center gap-3 p-6">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-sm text-muted-foreground">Loading dashboard data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="clinical-surface flex min-h-[60vh] items-center justify-center px-4">
        <div className="clinical-card max-w-md p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger">
            <Activity className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold text-foreground">Failed to load dashboard data</h2>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <button onClick={fetchDashboardData} className="clinical-btn clinical-btn-primary mt-5">
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="clinical-surface flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">No data available</p>
      </div>
    );
  }

  const { stats, appointmentsChart } = data;

  const statusEntries = Object.entries(stats?.appointmentsByStatus || {});
  const totalStatus = statusEntries.reduce((sum, [, v]) => sum + (v as number), 0);
  const completedCount = statusEntries
    .filter(([key]) => key.toLowerCase().includes('complet'))
    .reduce((sum, [, v]) => sum + (v as number), 0);
  const completionRate = totalStatus > 0 ? Math.round((completedCount / totalStatus) * 100) : 0;

  const goalTarget = 200;
  const goalProgress = Math.min(100, Math.round(((stats?.overview?.totalAppointments || 0) / goalTarget) * 100));

  const metricPills = [
    { label: 'Today', value: stats?.overview?.todayAppointments ?? 0, icon: CalendarDays, color: 'text-[#0e7490] bg-[#0e7490]/10' },
    { label: 'Upcoming', value: stats?.overview?.upcomingAppointments ?? 0, icon: Clock, color: 'text-[#0369a1] bg-[#0369a1]/10' },
    { label: 'Pending Contacts', value: stats?.overview?.pendingContacts ?? 0, icon: Activity, color: 'text-amber-600 bg-amber-500/10' },
    { label: 'Avg Rating', value: (stats?.reviews?.averageRating || 0).toFixed(1), icon: Star, color: 'text-yellow-600 bg-yellow-500/10' },
  ];

  const recent = stats?.recentAppointments?.slice(0, 5) || [];
  const initials = (adminInfo?.name || 'A').charAt(0).toUpperCase();

  const chartTooltipStyle = {
    backgroundColor: isDark ? '#0c211d' : '#ffffff',
    borderColor: isDark ? '#1e3a34' : '#d8e6e1',
    color: isDark ? '#e8f5f1' : '#102a26',
    borderRadius: '12px',
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500">{stats?.location || 'Adinas General Hospital'}</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as any)}
              className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 focus:border-[#0e7490] focus:outline-none focus:ring-2 focus:ring-[#0e7490]/20"
              aria-label="Chart period"
            >
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
            <button
              onClick={fetchDashboardData}
              className="rounded-full bg-[#0e7490] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#155e75]"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT COLUMN */}
          <div className="space-y-6">
            {/* Profile summary */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0e7490] text-xl font-bold text-white">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold text-gray-900">{adminInfo?.name || 'Admin'}</p>
                  <p className="truncate text-sm text-gray-500">{adminInfo?.email || 'admin@adinashospital.com'}</p>
                  <span className="mt-1 inline-block rounded-full bg-[#0e7490]/10 px-2 py-0.5 text-[11px] font-semibold text-[#0e7490]">
                    {adminInfo?.role || 'Administrator'}
                  </span>
                </div>
              </div>
              <Link
                href="/admin/profile"
                className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#0e7490] hover:underline"
              >
                View profile <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Completion ring */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-900">Appointment Completion</h3>
              <div className="mt-4 flex items-center gap-5">
                <ProgressRing value={completionRate} size={110} stroke={10} color="#0e7490" />
                <div className="space-y-2 text-sm">
                  <p className="text-gray-500">Completed <span className="font-semibold text-gray-900">{completedCount}</span></p>
                  <p className="text-gray-500">Total <span className="font-semibold text-gray-900">{totalStatus}</span></p>
                </div>
              </div>
            </div>

            {/* Goal ring */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-900">Monthly Goal</h3>
              <div className="mt-4 flex items-center gap-5">
                <ProgressRing value={goalProgress} size={110} stroke={10} color="#0369a1" />
                <div className="space-y-2 text-sm">
                  <p className="text-gray-500">Appointments <span className="font-semibold text-gray-900">{stats?.overview?.totalAppointments || 0}</span></p>
                  <p className="text-gray-500">Target <span className="font-semibold text-gray-900">{goalTarget}</span></p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-6 lg:col-span-2">
            {/* Announcement banner */}
            <div className="rounded-2xl bg-gradient-to-r from-[#0e7490] to-[#0891b2] p-6 text-white shadow-sm">
              <h2 className="text-lg font-bold">Welcome back to Adinas General Hospital</h2>
              <p className="mt-1 text-sm text-white/80">Here is what is happening across your hospital today.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                  {stats?.overview?.todayAppointments ?? 0} appointments today
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                  {stats?.overview?.pendingContacts ?? 0} pending messages
                </span>
              </div>
            </div>

            {/* Metric pills */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {metricPills.map((pill) => {
                const Icon = pill.icon;
                return (
                  <div key={pill.label} className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${pill.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-gray-900">{pill.value}</p>
                      <p className="text-[11px] font-medium text-gray-500">{pill.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Activity Statistic */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-4">
                <h3 className="text-base font-semibold text-gray-900">Activity Statistic</h3>
                <p className="text-xs text-gray-500">Appointments over time</p>
              </div>
              {appointmentsChart.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={appointmentsChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={chartTooltipStyle} />
                      <Bar dataKey="appointments" fill="#0e7490" radius={[6, 6, 0, 0]} name="Appointments" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyChart title="No appointment data available" description="Add appointments to see the chart" />
              )}
            </div>

            {/* Mini cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Recent appointments */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h3 className="text-base font-semibold text-gray-900">Recent Appointments</h3>
                <div className="mt-4 space-y-3">
                  {recent.length === 0 ? (
                    <p className="text-sm text-gray-500">No recent appointments</p>
                  ) : (
                    recent.map((appt) => (
                      <div key={appt.id} className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-gray-900">{appt.patientName}</p>
                          <p className="truncate text-xs text-gray-500">
                            {appt.doctor?.name || 'Unassigned'} • {appt.service?.name || 'General'}
                          </p>
                        </div>
                        <span className={`ml-3 shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusColor(appt.status)}`}>
                          {appt.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Status + reviews */}
              <div className="space-y-6">
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                  <h3 className="text-base font-semibold text-gray-900">Appointment Status</h3>
                  <div className="mt-4 space-y-2">
                    {statusEntries.length === 0 ? (
                      <p className="text-sm text-gray-500">No data</p>
                    ) : (
                      statusEntries.map(([status, count]) => (
                        <div key={status} className="flex items-center justify-between text-sm">
                          <span className="capitalize text-gray-600">{status.toLowerCase()}</span>
                          <span className="font-semibold text-gray-900">{count as number}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                  <h3 className="text-base font-semibold text-gray-900">Patient Reviews</h3>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex items-center">{renderStars(stats?.reviews?.averageRating || 0)}</div>
                    <span className="text-sm font-semibold text-gray-900">{(stats?.reviews?.averageRating || 0).toFixed(1)}</span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">{stats?.reviews?.totalReviews || 0} total reviews</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyChart({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex h-72 items-center justify-center rounded-xl border border-dashed border-border bg-surface-muted">
      <div className="text-center">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function ProgressRing({ value, size = 120, stroke = 10, color = '#0e7490' }: { value: number; size?: number; stroke?: number; color?: string }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, value));
  const offset = circumference - (clamped / 100) * circumference;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#e5e7eb" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-2xl font-bold text-gray-900">{clamped}%</span>
      </div>
    </div>
  );
}

function statusColor(status: string) {
  const s = status?.toLowerCase() || '';
  if (s.includes('complet')) return 'bg-green-100 text-green-700';
  if (s.includes('cancel')) return 'bg-red-100 text-red-700';
  if (s.includes('pend') || s.includes('wait')) return 'bg-amber-100 text-amber-700';
  if (s.includes('confirm')) return 'bg-blue-100 text-blue-700';
  return 'bg-gray-100 text-gray-600';
}
