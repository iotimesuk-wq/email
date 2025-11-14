import { useState } from 'react';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import Layout from '../components/Layout';
import { domainsAPI, backlinksAPI } from '../lib/api';
import { useAuthStore } from '../lib/store';
import { MagnifyingGlassIcon, LinkIcon, GlobeAltIcon, ChartBarIcon } from '@heroicons/react/24/outline';

export default function SiteExplorer() {
  const router = useRouter();
  const { token } = useAuthStore();
  const [domain, setDomain] = useState('');
  const [searchedDomain, setSearchedDomain] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const { data: domainData, isLoading, refetch } = useQuery(
    ['domain', searchedDomain],
    () => domainsAPI.getOverview(searchedDomain).then((res) => res.data),
    {
      enabled: !!searchedDomain && !!token,
    }
  );

  const { data: backlinksData } = useQuery(
    ['backlinks', searchedDomain],
    () => backlinksAPI.get({ url: searchedDomain, limit: 20 }).then((res) => res.data),
    {
      enabled: !!searchedDomain && activeTab === 'backlinks' && !!token,
    }
  );

  const handleSearch = (e) => {
    e.preventDefault();
    if (domain.trim()) {
      const cleanDomain = domain.toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
      setSearchedDomain(cleanDomain);
    }
  };

  if (!token) {
    router.push('/login');
    return null;
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Site Explorer</h1>
          <p className="mt-1 text-sm text-gray-500">
            Analyze any domain's backlinks, organic traffic, and top pages
          </p>
        </div>

        {/* Search */}
        <div className="card">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="Enter domain (e.g., example.com)"
                className="input"
              />
            </div>
            <button type="submit" className="btn-primary flex items-center">
              <MagnifyingGlassIcon className="h-5 w-5 mr-2" />
              Analyze
            </button>
          </form>
        </div>

        {isLoading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Analyzing domain...</p>
          </div>
        )}

        {domainData && !isLoading && (
          <>
            {/* Domain Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="metric-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Domain Rating</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {domainData.domain.domainRating || 0}
                    </p>
                  </div>
                  <ChartBarIcon className="h-8 w-8 text-blue-500" />
                </div>
              </div>

              <div className="metric-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Backlinks</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {domainData.metrics?.totalBacklinks?.toLocaleString() || 0}
                    </p>
                  </div>
                  <LinkIcon className="h-8 w-8 text-purple-500" />
                </div>
              </div>

              <div className="metric-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Referring Domains</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {domainData.domain.referringDomains?.toLocaleString() || 0}
                    </p>
                  </div>
                  <GlobeAltIcon className="h-8 w-8 text-green-500" />
                </div>
              </div>

              <div className="metric-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Organic Keywords</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {domainData.domain.organicKeywords?.toLocaleString() || 0}
                    </p>
                  </div>
                  <MagnifyingGlassIcon className="h-8 w-8 text-orange-500" />
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                {['overview', 'backlinks', 'pages', 'keywords'].map((tab) => (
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
            <div className="card">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Top Pages</h3>
                    {domainData.topPages?.length > 0 ? (
                      <div className="space-y-2">
                        {domainData.topPages.map((page, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 border border-gray-200 rounded">
                            <div className="flex-1 truncate">
                              <p className="text-sm font-medium text-gray-900 truncate">{page.title || page.url}</p>
                              <p className="text-xs text-gray-500 truncate">{page.url}</p>
                            </div>
                            <div className="ml-4 text-right">
                              <p className="text-sm text-gray-900">{page.organicTraffic?.toLocaleString() || 0}</p>
                              <p className="text-xs text-gray-500">traffic</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-8">No data available</p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4">Top Keywords</h3>
                    {domainData.topKeywords?.length > 0 ? (
                      <div className="space-y-2">
                        {domainData.topKeywords.map((ranking, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 border border-gray-200 rounded">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{ranking.keyword.keyword}</p>
                              <p className="text-xs text-gray-500">Volume: {ranking.keyword.searchVolume?.toLocaleString()}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-green-600">#{ranking.position}</p>
                              <p className="text-xs text-gray-500">position</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-8">No data available</p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'backlinks' && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Backlinks</h3>
                  {backlinksData?.backlinks?.length > 0 ? (
                    <div className="space-y-2">
                      {backlinksData.backlinks.map((backlink, idx) => (
                        <div key={idx} className="p-3 border border-gray-200 rounded">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{backlink.anchorText || 'No anchor text'}</p>
                              <p className="text-xs text-gray-500 truncate mt-1">{backlink.sourceUrl}</p>
                              <p className="text-xs text-gray-400 mt-1">
                                From: {backlink.sourceDomain?.domain} | {backlink.linkType}
                              </p>
                            </div>
                            <span className={`px-2 py-1 text-xs rounded ${
                              backlink.linkType === 'dofollow'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {backlink.linkType}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">No backlinks found</p>
                  )}
                </div>
              )}

              {activeTab === 'pages' && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Top Pages</h3>
                  {domainData.topPages?.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Page</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Traffic</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Keywords</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Backlinks</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {domainData.topPages.map((page, idx) => (
                            <tr key={idx}>
                              <td className="px-6 py-4">
                                <div className="text-sm font-medium text-gray-900 truncate max-w-md">{page.title}</div>
                                <div className="text-xs text-gray-500 truncate max-w-md">{page.url}</div>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-900">{page.organicTraffic?.toLocaleString() || 0}</td>
                              <td className="px-6 py-4 text-sm text-gray-900">{page.organicKeywords?.toLocaleString() || 0}</td>
                              <td className="px-6 py-4 text-sm text-gray-900">{page.backlinksCount?.toLocaleString() || 0}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">No pages found</p>
                  )}
                </div>
              )}

              {activeTab === 'keywords' && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Ranking Keywords</h3>
                  {domainData.topKeywords?.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Keyword</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Position</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Volume</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Difficulty</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {domainData.topKeywords.map((ranking, idx) => (
                            <tr key={idx}>
                              <td className="px-6 py-4 text-sm font-medium text-gray-900">{ranking.keyword.keyword}</td>
                              <td className="px-6 py-4 text-sm text-gray-900">#{ranking.position}</td>
                              <td className="px-6 py-4 text-sm text-gray-900">{ranking.keyword.searchVolume?.toLocaleString()}</td>
                              <td className="px-6 py-4 text-sm text-gray-900">{ranking.keyword.difficulty}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">No keywords found</p>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
