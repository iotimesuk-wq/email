import { useState } from 'react';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import Layout from '../components/Layout';
import { keywordsAPI } from '../lib/api';
import { useAuthStore } from '../lib/store';
import { MagnifyingGlassIcon, ChartBarIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';

export default function KeywordExplorer() {
  const router = useRouter();
  const { token } = useAuthStore();
  const [keyword, setKeyword] = useState('');
  const [searchedKeyword, setSearchedKeyword] = useState('');

  const { data: keywordData, isLoading } = useQuery(
    ['keyword', searchedKeyword],
    () => keywordsAPI.analyze(searchedKeyword).then((res) => res.data),
    {
      enabled: !!searchedKeyword && !!token,
    }
  );

  const { data: ideasData } = useQuery(
    ['keyword-ideas', searchedKeyword],
    () => keywordsAPI.getIdeas(searchedKeyword, 20).then((res) => res.data),
    {
      enabled: !!searchedKeyword && !!token,
    }
  );

  const handleSearch = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      setSearchedKeyword(keyword.trim());
    }
  };

  if (!token) {
    router.push('/login');
    return null;
  }

  const getDifficultyColor = (difficulty) => {
    if (difficulty < 30) return 'text-green-600';
    if (difficulty < 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getDifficultyLabel = (difficulty) => {
    if (difficulty < 30) return 'Easy';
    if (difficulty < 60) return 'Medium';
    return 'Hard';
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Keyword Explorer</h1>
          <p className="mt-1 text-sm text-gray-500">
            Research keywords, analyze difficulty, and discover opportunities
          </p>
        </div>

        {/* Search */}
        <div className="card">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Enter keyword (e.g., 'seo tools')"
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
            <p className="mt-4 text-gray-600">Analyzing keyword...</p>
          </div>
        )}

        {keywordData && !isLoading && (
          <>
            {/* Keyword Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="metric-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Search Volume</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {keywordData.keyword.searchVolume?.toLocaleString() || 0}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">per month</p>
                  </div>
                  <ChartBarIcon className="h-8 w-8 text-blue-500" />
                </div>
              </div>

              <div className="metric-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Keyword Difficulty</p>
                    <p className={`text-3xl font-bold ${getDifficultyColor(keywordData.keyword.difficulty)}`}>
                      {keywordData.keyword.difficulty || 0}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {getDifficultyLabel(keywordData.keyword.difficulty)}
                    </p>
                  </div>
                  <div className={`h-12 w-12 rounded-full flex items-center justify-center ${
                    keywordData.keyword.difficulty < 30 ? 'bg-green-100' :
                    keywordData.keyword.difficulty < 60 ? 'bg-yellow-100' : 'bg-red-100'
                  }`}>
                    <span className={`text-2xl font-bold ${getDifficultyColor(keywordData.keyword.difficulty)}`}>
                      {getDifficultyLabel(keywordData.keyword.difficulty)[0]}
                    </span>
                  </div>
                </div>
              </div>

              <div className="metric-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">CPC</p>
                    <p className="text-3xl font-bold text-gray-900">
                      ${keywordData.keyword.cpc?.toFixed(2) || '0.00'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">cost per click</p>
                  </div>
                  <CurrencyDollarIcon className="h-8 w-8 text-green-500" />
                </div>
              </div>

              <div className="metric-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Competition</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {(keywordData.keyword.competition * 100)?.toFixed(0) || 0}%
                    </p>
                    <p className="text-xs text-gray-500 mt-1">paid competition</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center">
                    <span className="text-2xl font-bold text-purple-600">
                      {keywordData.keyword.competition < 0.3 ? 'L' :
                       keywordData.keyword.competition < 0.7 ? 'M' : 'H'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* SERP Results */}
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">SERP Overview</h2>
              {keywordData.serpResults?.length > 0 ? (
                <div className="space-y-3">
                  {keywordData.serpResults.map((result, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start">
                        <div className="flex-shrink-0">
                          <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-primary-100 text-primary-600 font-semibold">
                            {result.position}
                          </span>
                        </div>
                        <div className="ml-4 flex-1">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-medium text-primary-600 hover:text-primary-700">
                              {result.title}
                            </h3>
                            <span className="text-sm text-gray-500">{result.domain}</span>
                          </div>
                          <p className="text-xs text-green-700 mt-1">{result.url}</p>
                          <p className="text-sm text-gray-600 mt-2">{result.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No SERP data available</p>
              )}
            </div>

            {/* Keyword Ideas */}
            {ideasData && ideasData.length > 0 && (
              <div className="card">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Related Keywords</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {ideasData.map((idea, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setKeyword(idea);
                        setSearchedKeyword(idea);
                      }}
                      className="text-left p-3 border border-gray-200 rounded hover:bg-gray-50 transition-colors"
                    >
                      <p className="text-sm font-medium text-gray-900">{idea}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {!searchedKeyword && !isLoading && (
          <div className="card text-center py-12">
            <MagnifyingGlassIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Start Your Keyword Research</h3>
            <p className="text-gray-500">
              Enter a keyword above to see search volume, difficulty, SERP data, and related keywords
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
