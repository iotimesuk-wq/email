import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import Layout from '../../components/Layout';
import { projectsAPI, keywordsAPI, auditsAPI, rankingsAPI } from '../../lib/api';
import { useAuthStore } from '../../lib/store';
import toast from 'react-hot-toast';
import {
  ChartBarIcon,
  MagnifyingGlassIcon,
  CursorArrowRaysIcon,
  PlusIcon,
  TrashIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
} from '@heroicons/react/24/outline';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function ProjectDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { token } = useAuthStore();
  const queryClient = useQueryClient();
  const [showAddKeyword, setShowAddKeyword] = useState(false);
  const [newKeyword, setNewKeyword] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const { data: project, isLoading } = useQuery(
    ['project', id],
    () => projectsAPI.getOne(id).then((res) => res.data),
    { enabled: !!id && !!token }
  );

  const { data: keywords } = useQuery(
    ['project-keywords', id],
    () => keywordsAPI.getForProject(id).then((res) => res.data),
    { enabled: !!id && !!token }
  );

  const { data: audits } = useQuery(
    ['project-audits', id],
    () => auditsAPI.getForProject(id).then((res) => res.data),
    { enabled: !!id && !!token }
  );

  const { data: rankings } = useQuery(
    ['project-rankings', id],
    () => rankingsAPI.getForProject(id, 30).then((res) => res.data),
    { enabled: !!id && !!token }
  );

  const addKeywordMutation = useMutation(
    (keyword) => keywordsAPI.addToProject(id, keyword),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['project-keywords', id]);
        setShowAddKeyword(false);
        setNewKeyword('');
        toast.success('Keyword added successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to add keyword');
      },
    }
  );

  const runAuditMutation = useMutation(
    () => auditsAPI.create(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['project-audits', id]);
        toast.success('Site audit started!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to start audit');
      },
    }
  );

  const handleAddKeyword = (e) => {
    e.preventDefault();
    if (newKeyword.trim()) {
      addKeywordMutation.mutate(newKeyword.trim());
    }
  };

  if (!token) {
    router.push('/login');
    return null;
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-500">Project not found</p>
        </div>
      </Layout>
    );
  }

  // Calculate ranking changes
  const keywordsWithChanges = keywords?.map(keyword => {
    const latestRanking = keyword.rankings?.[0];
    return {
      ...keyword,
      currentPosition: latestRanking?.position,
      change: 0 // Would calculate from historical data
    };
  });

  // Prepare chart data
  const rankingChartData = rankings?.reduce((acc, ranking) => {
    const date = new Date(ranking.date).toLocaleDateString();
    const existing = acc.find(item => item.date === date);
    if (existing) {
      existing.avgPosition = (existing.avgPosition + ranking.position) / 2;
    } else {
      acc.push({ date, avgPosition: ranking.position });
    }
    return acc;
  }, []) || [];

  const latestAudit = audits?.[0];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
              <p className="mt-1 text-sm text-gray-500">{project.domain}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => router.push(`/site-explorer?domain=${project.domain}`)}
                className="btn-secondary"
              >
                Analyze Domain
              </button>
              <button
                onClick={() => runAuditMutation.mutate()}
                disabled={runAuditMutation.isLoading}
                className="btn-primary"
              >
                {runAuditMutation.isLoading ? 'Starting...' : 'Run Audit'}
              </button>
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="metric-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Keywords</p>
                <p className="text-3xl font-bold text-gray-900">{keywords?.length || 0}</p>
              </div>
              <MagnifyingGlassIcon className="h-8 w-8 text-blue-500" />
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg. Position</p>
                <p className="text-3xl font-bold text-gray-900">
                  {keywordsWithChanges?.length > 0
                    ? Math.round(
                        keywordsWithChanges.reduce((sum, k) => sum + (k.currentPosition || 0), 0) /
                          keywordsWithChanges.length
                      )
                    : 0}
                </p>
              </div>
              <ChartBarIcon className="h-8 w-8 text-green-500" />
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Site Health</p>
                <p className="text-3xl font-bold text-gray-900">
                  {latestAudit?.score ? Math.round(latestAudit.score) : 'N/A'}
                </p>
              </div>
              <CursorArrowRaysIcon className="h-8 w-8 text-purple-500" />
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Issues</p>
                <p className="text-3xl font-bold text-gray-900">{latestAudit?.issuesFound || 0}</p>
              </div>
              <div className={`h-12 w-12 rounded-full flex items-center justify-center ${
                !latestAudit?.issuesFound ? 'bg-green-100' :
                latestAudit.issuesFound < 10 ? 'bg-yellow-100' : 'bg-red-100'
              }`}>
                <span className={`text-2xl font-bold ${
                  !latestAudit?.issuesFound ? 'text-green-600' :
                  latestAudit.issuesFound < 10 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {!latestAudit?.issuesFound ? '✓' : '!'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {['overview', 'keywords', 'audits', 'rankings'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`${
                  activeTab === tab
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm capitalize`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Ranking Trend */}
            {rankingChartData.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-semibold mb-4">Ranking Trend (30 Days)</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={rankingChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis reversed domain={[1, 100]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="avgPosition" stroke="#3b82f6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-lg font-semibold mb-4">Top Keywords</h3>
                {keywordsWithChanges?.length > 0 ? (
                  <div className="space-y-2">
                    {keywordsWithChanges.slice(0, 5).map((keyword, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 border border-gray-200 rounded">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{keyword.keyword}</p>
                          <p className="text-xs text-gray-500">Vol: {keyword.searchVolume?.toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-green-600">
                            {keyword.currentPosition ? `#${keyword.currentPosition}` : 'N/A'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No keywords tracked yet</p>
                )}
              </div>

              <div className="card">
                <h3 className="text-lg font-semibold mb-4">Recent Audits</h3>
                {audits?.length > 0 ? (
                  <div className="space-y-2">
                    {audits.slice(0, 5).map((audit, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 border border-gray-200 rounded cursor-pointer hover:bg-gray-50"
                        onClick={() => router.push(`/audits/${audit.id}`)}
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            Audit #{audit.id.slice(0, 8)}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(audit.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-bold ${
                            audit.score >= 80 ? 'text-green-600' :
                            audit.score >= 60 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            Score: {Math.round(audit.score)}
                          </p>
                          <p className="text-xs text-gray-500">{audit.issuesFound} issues</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">No audits yet</p>
                    <button
                      onClick={() => runAuditMutation.mutate()}
                      className="btn-primary"
                    >
                      Run First Audit
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'keywords' && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Tracked Keywords</h3>
              <button
                onClick={() => setShowAddKeyword(true)}
                className="btn-primary flex items-center"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Keyword
              </button>
            </div>

            {keywords?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Keyword</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Position</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Volume</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Difficulty</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Change</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {keywordsWithChanges.map((keyword, idx) => (
                      <tr key={idx}>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{keyword.keyword}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {keyword.currentPosition ? `#${keyword.currentPosition}` : 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {keyword.searchVolume?.toLocaleString() || 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">{keyword.difficulty || 'N/A'}</td>
                        <td className="px-6 py-4 text-sm">
                          {keyword.change > 0 ? (
                            <span className="flex items-center text-green-600">
                              <ArrowTrendingUpIcon className="h-4 w-4 mr-1" />
                              {keyword.change}
                            </span>
                          ) : keyword.change < 0 ? (
                            <span className="flex items-center text-red-600">
                              <ArrowTrendingDownIcon className="h-4 w-4 mr-1" />
                              {Math.abs(keyword.change)}
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <MagnifyingGlassIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No keywords tracked yet</p>
                <button
                  onClick={() => setShowAddKeyword(true)}
                  className="btn-primary"
                >
                  Add First Keyword
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'audits' && (
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Site Audits</h3>
            {audits?.length > 0 ? (
              <div className="space-y-3">
                {audits.map((audit, idx) => (
                  <div
                    key={idx}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                    onClick={() => router.push(`/audits/${audit.id}`)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4">
                          <div className={`h-16 w-16 rounded-full flex items-center justify-center ${
                            audit.score >= 80 ? 'bg-green-100' :
                            audit.score >= 60 ? 'bg-yellow-100' : 'bg-red-100'
                          }`}>
                            <span className={`text-2xl font-bold ${
                              audit.score >= 80 ? 'text-green-600' :
                              audit.score >= 60 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {Math.round(audit.score)}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              Audit from {new Date(audit.createdAt).toLocaleDateString()}
                            </p>
                            <p className="text-sm text-gray-500">
                              {audit.pagesCrawled} pages crawled • {audit.issuesFound} issues found
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              Status: <span className="capitalize">{audit.status}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <button className="btn-secondary text-sm">View Details</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <CursorArrowRaysIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No audits run yet</p>
                <button
                  onClick={() => runAuditMutation.mutate()}
                  className="btn-primary"
                >
                  Run First Audit
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'rankings' && (
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Ranking History</h3>
            {rankings?.length > 0 ? (
              <div className="space-y-4">
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={rankingChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis reversed domain={[1, 100]} />
                    <Tooltip />
                    <Bar dataKey="avgPosition" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Keyword</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Position</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">URL</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {rankings.slice(0, 20).map((ranking, idx) => (
                        <tr key={idx}>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {new Date(ranking.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            {ranking.keyword.keyword}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">#{ranking.position}</td>
                          <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-md">
                            {ranking.url}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <ChartBarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No ranking data available yet</p>
              </div>
            )}
          </div>
        )}

        {/* Add Keyword Modal */}
        {showAddKeyword && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Add Keyword</h2>
              <form onSubmit={handleAddKeyword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Keyword
                  </label>
                  <input
                    type="text"
                    required
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    className="input"
                    placeholder="e.g., seo tools"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddKeyword(false)}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={addKeywordMutation.isLoading}
                    className="flex-1 btn-primary"
                  >
                    {addKeywordMutation.isLoading ? 'Adding...' : 'Add'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
