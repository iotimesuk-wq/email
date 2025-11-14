import { useState } from 'react';
import { useRouter } from 'next/router';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import Layout from '../components/Layout';
import { projectsAPI, auditsAPI } from '../lib/api';
import { useAuthStore } from '../lib/store';
import toast from 'react-hot-toast';
import { PlusIcon, TrashIcon, ChartBarIcon } from '@heroicons/react/24/outline';

export default function Projects() {
  const router = useRouter();
  const { token } = useAuthStore();
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', domain: '' });

  const { data: projects, isLoading } = useQuery(
    'projects',
    () => projectsAPI.getAll().then((res) => res.data),
    { enabled: !!token }
  );

  const createMutation = useMutation(
    (data) => projectsAPI.create(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('projects');
        setShowCreateModal(false);
        setNewProject({ name: '', domain: '' });
        toast.success('Project created successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to create project');
      },
    }
  );

  const deleteMutation = useMutation(
    (id) => projectsAPI.delete(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('projects');
        toast.success('Project deleted successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to delete project');
      },
    }
  );

  const runAuditMutation = useMutation(
    (projectId) => auditsAPI.create(projectId),
    {
      onSuccess: () => {
        toast.success('Site audit started!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to start audit');
      },
    }
  );

  const handleCreate = (e) => {
    e.preventDefault();
    createMutation.mutate(newProject);
  };

  if (!token) {
    router.push('/login');
    return null;
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your SEO projects and track their performance
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            New Project
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : projects?.length === 0 ? (
          <div className="card text-center py-12">
            <ChartBarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No projects yet</h3>
            <p className="text-gray-500 mb-6">
              Create your first project to start tracking your SEO performance
            </p>
            <button onClick={() => setShowCreateModal(true)} className="btn-primary">
              <PlusIcon className="h-5 w-5 inline mr-2" />
              Create Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div key={project.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">{project.domain}</p>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this project?')) {
                        deleteMutation.mutate(project.id);
                      }
                    }}
                    className="text-red-600 hover:text-red-700"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {project._count?.keywords || 0}
                    </p>
                    <p className="text-xs text-gray-500">Keywords</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {project._count?.audits || 0}
                    </p>
                    <p className="text-xs text-gray-500">Audits</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => router.push(`/projects/${project.id}`)}
                    className="w-full btn-primary"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => runAuditMutation.mutate(project.id)}
                    className="w-full btn-secondary"
                  >
                    Run Audit
                  </button>
                </div>

                <p className="text-xs text-gray-400 mt-4">
                  Updated {new Date(project.updatedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Create New Project</h2>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    className="input"
                    placeholder="My Website"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Domain
                  </label>
                  <input
                    type="text"
                    required
                    value={newProject.domain}
                    onChange={(e) => setNewProject({ ...newProject, domain: e.target.value })}
                    className="input"
                    placeholder="example.com"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Enter domain without http:// or https://
                  </p>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createMutation.isLoading}
                    className="flex-1 btn-primary"
                  >
                    {createMutation.isLoading ? 'Creating...' : 'Create'}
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
