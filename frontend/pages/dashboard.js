import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import Layout from '../components/Layout';
import { useAuthStore, useProjectStore } from '../lib/store';
import { projectsAPI } from '../lib/api';
import {
  ChartBarIcon,
  CursorArrowRaysIcon,
  LinkIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';

export default function Dashboard() {
  const router = useRouter();
  const { token } = useAuthStore();
  const { projects, setProjects } = useProjectStore();

  useEffect(() => {
    if (!token) {
      router.push('/login');
    }
  }, [token, router]);

  const { data: projectsData, isLoading } = useQuery(
    'projects',
    () => projectsAPI.getAll().then((res) => res.data),
    {
      enabled: !!token,
      onSuccess: (data) => setProjects(data),
    }
  );

  const stats = [
    {
      name: 'Total Projects',
      value: projects?.length || 0,
      icon: ChartBarIcon,
      color: 'bg-blue-500',
    },
    {
      name: 'Keywords Tracked',
      value: projects?.reduce((acc, p) => acc + (p._count?.keywords || 0), 0) || 0,
      icon: MagnifyingGlassIcon,
      color: 'bg-green-500',
    },
    {
      name: 'Site Audits',
      value: projects?.reduce((acc, p) => acc + (p._count?.audits || 0), 0) || 0,
      icon: CursorArrowRaysIcon,
      color: 'bg-purple-500',
    },
    {
      name: 'Backlinks',
      value: '0',
      icon: LinkIcon,
      color: 'bg-orange-500',
    },
  ];

  if (!token) return null;

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Overview of your SEO projects and metrics
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.name} className="metric-card">
              <div className="flex items-center">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Projects */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Recent Projects</h2>
            <button
              onClick={() => router.push('/projects')}
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View all
            </button>
          </div>

          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            </div>
          ) : projects?.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No projects yet</p>
              <button
                onClick={() => router.push('/projects')}
                className="btn-primary"
              >
                Create your first project
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {projects?.slice(0, 5).map((project) => (
                <div
                  key={project.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                  onClick={() => router.push(`/projects/${project.id}`)}
                >
                  <div>
                    <h3 className="font-medium text-gray-900">{project.name}</h3>
                    <p className="text-sm text-gray-500">{project.domain}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">
                      {project._count?.keywords || 0} keywords
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(project.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => router.push('/site-explorer')}
            className="card hover:shadow-lg transition-shadow text-left"
          >
            <MagnifyingGlassIcon className="h-8 w-8 text-primary-600 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-1">Site Explorer</h3>
            <p className="text-sm text-gray-600">
              Analyze any domain's backlinks and organic traffic
            </p>
          </button>

          <button
            onClick={() => router.push('/keyword-explorer')}
            className="card hover:shadow-lg transition-shadow text-left"
          >
            <ChartBarIcon className="h-8 w-8 text-green-600 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-1">Keyword Explorer</h3>
            <p className="text-sm text-gray-600">
              Research keywords and analyze SERP data
            </p>
          </button>

          <button
            onClick={() => router.push('/projects')}
            className="card hover:shadow-lg transition-shadow text-left"
          >
            <CursorArrowRaysIcon className="h-8 w-8 text-purple-600 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-1">Site Audit</h3>
            <p className="text-sm text-gray-600">
              Run technical SEO audits on your websites
            </p>
          </button>
        </div>
      </div>
    </Layout>
  );
}
