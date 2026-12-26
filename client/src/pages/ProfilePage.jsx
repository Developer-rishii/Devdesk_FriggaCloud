import React from 'react';
import { useEffect, useState } from 'react';
import { Alert } from '../components/common/Alert.jsx';
import { LoadingScreen } from '../components/common/LoadingScreen.jsx';
import { ProfileHeroCard } from '../components/profile/ProfileHeroCard.jsx';
import { ProfileWorkspaceGrid } from '../components/profile/ProfileWorkspaceGrid.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getApiErrorMessage } from '../services/api.js';
import { fetchDashboardOverview } from '../services/dashboardService.js';
import { fetchProjects } from '../services/projectService.js';

export function ProfilePage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([fetchProjects(), fetchDashboardOverview()])
      .then(([projectItems, dashboardData]) => {
        if (!active) return;
        setProjects(projectItems);
        setOverview(dashboardData);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingScreen message="Loading profile..." />;
  }

  const completedProjects = projects.filter((p) => p.status === 'completed').length;
  const stats = overview?.stats || {};
  const activeTasks =
    (stats.pendingTasks ?? 0) +
    (stats.inProgressTasks ?? 0) +
    (stats.inReviewTasks ?? 0);

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">
      <Alert message={error} />
      <ProfileHeroCard
        user={user}
        metrics={{
          totalProjects: projects.length,
          completedProjects,
          activeTasks,
          totalTasks: stats.totalTasks ?? 0,
        }}
      />
      <ProfileWorkspaceGrid projects={projects} />
    </div>
  );
}
