import { useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { useAuthStore } from '../lib/store';
import toast from 'react-hot-toast';

export default function Settings() {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');

  if (!token) {
    router.push('/login');
    return null;
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your account settings and preferences
          </p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {['profile', 'api', 'notifications'].map((tab) => (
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
        {activeTab === 'profile' && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Profile Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  defaultValue={user?.name}
                  className="input"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  defaultValue={user?.email}
                  className="input"
                  disabled
                />
                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
              </div>
              <div>
                <button
                  onClick={() => toast.success('Profile updated successfully!')}
                  className="btn-primary"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'api' && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">API Keys</h2>
            <p className="text-gray-600 mb-4">
              Manage your API keys for programmatic access to your data
            </p>
            <div className="space-y-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Production API Key</p>
                    <p className="text-sm text-gray-500">Created on {new Date().toLocaleDateString()}</p>
                  </div>
                  <button className="btn-secondary text-sm">Regenerate</button>
                </div>
                <div className="mt-3">
                  <code className="block bg-gray-100 p-2 rounded text-sm text-gray-900">
                    sk_live_xxxxxxxxxxxxxxxxxxxx
                  </code>
                </div>
              </div>
              <button className="btn-primary">Create New API Key</button>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Notification Preferences</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Audit Completion</p>
                  <p className="text-sm text-gray-500">Get notified when site audits complete</p>
                </div>
                <input type="checkbox" className="h-5 w-5 text-primary-600" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Ranking Changes</p>
                  <p className="text-sm text-gray-500">Get notified of significant ranking changes</p>
                </div>
                <input type="checkbox" className="h-5 w-5 text-primary-600" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Weekly Reports</p>
                  <p className="text-sm text-gray-500">Receive weekly summary reports</p>
                </div>
                <input type="checkbox" className="h-5 w-5 text-primary-600" />
              </div>
              <div>
                <button
                  onClick={() => toast.success('Notification preferences saved!')}
                  className="btn-primary"
                >
                  Save Preferences
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
