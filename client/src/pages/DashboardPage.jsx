import React from 'react';
import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { PriorityTasksTable } from '../components/dashboard/PriorityTasksTable.jsx';
import { ProjectProgressCard } from '../components/dashboard/ProjectProgressCard.jsx';
import { RecentActivityCard } from '../components/dashboard/RecentActivityCard.jsx';
import { StatCardsGrid } from '../components/dashboard/StatCardsGrid.jsx';
import { TaskDistributionCard } from '../components/dashboard/TaskDistributionCard.jsx';
import { WeeklyActivityCard } from '../components/dashboard/WeeklyActivityCard.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getApiErrorMessage } from '../services/api.js';
import { fetchDashboardOverview } from '../services/dashboardService.js';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage() {
  const { user } = useAuth();
  const outletContext = useOutletContext() || {};
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const overview = await fetchDashboardOverview();
      setData(overview);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard overview.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const firstName = user?.name?.split(' ')[0] || 'Developer';
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  if (loading) {
    return (
      <div className="py-16 text-center text-sm text-light-on-surface-variant">
        Loading workspace dashboard...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <section
        className="flex flex-wrap items-center justify-between gap-2"
        aria-label="Greeting"
      >
        <div>
          <h2 className="text-lg font-semibold text-light-on-surface">
            {getGreeting()}, {firstName}
          </h2>
          <p className="text-xs text-light-on-surface-variant">
            Here is what is happening across your projects today.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant text-xs font-medium tabular-nums">
          <span>{todayLabel}</span>
        </div>
      </section>

      {error && <Alert message={error} />}

      <StatCardsGrid stats={data?.stats} />

      <section
        className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
        aria-label="Sprint Analytics"
      >
        <ProjectProgressCard projects={data?.projectProgress || []} />
        <TaskDistributionCard distribution={data?.statusDistribution} />
        <WeeklyActivityCard activity={data?.weeklyActivity || []} />
      </section>

      <section
        className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
        aria-label="Priority Issues and Activity"
      >
        <PriorityTasksTable
          tasks={data?.highPriorityTasks || []}
          searchQuery={outletContext.searchQuery || ''}
        />
        <RecentActivityCard activities={data?.recentActivity || []} />
      </section>
    </div>
  );
}
