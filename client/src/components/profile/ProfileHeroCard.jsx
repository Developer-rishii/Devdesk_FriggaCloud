import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import { getApiErrorMessage } from '../../services/api.js';

const TECH_STACK = ['TypeScript', 'React', 'Node.js', 'MongoDB', 'Tailwind'];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'DD'
  );
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected image.'));
    reader.readAsDataURL(file);
  });
}

export function ProfileHeroCard({ user, metrics }) {
  const { updateProfile } = useAuth();
  const toast = useToast();
  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const [uploading, setUploading] = useState('');

  const initials = getInitials(user?.name);
  const completedProjects = metrics?.completedProjects ?? 0;
  const activeTasks = metrics?.activeTasks ?? 0;
  const totalTasks = metrics?.totalTasks ?? 0;

  async function handleImageSelected(event, field) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('Image size must be 2 MB or smaller.');
      return;
    }

    setUploading(field);
    try {
      const dataUrl = await readImageAsDataUrl(file);
      await updateProfile({ [field]: dataUrl });
      toast.success(
        field === 'avatarUrl'
          ? 'Profile photo updated.'
          : 'Cover banner updated.'
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to upload image.'));
    } finally {
      setUploading('');
    }
  }

  return (
    <section
      aria-label="Engineer profile overview"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden shadow-sm"
    >
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        aria-label="Upload profile photo"
        onChange={(e) => handleImageSelected(e, 'avatarUrl')}
        className="hidden"
      />
      <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        aria-label="Upload cover banner"
        onChange={(e) => handleImageSelected(e, 'coverUrl')}
        className="hidden"
      />

      <div
        className={`relative h-36 sm:h-44 p-4 flex justify-end items-start bg-cover bg-center ${
          user?.coverUrl ? '' : 'profile-cover-mesh'
        }`}
        style={
          user?.coverUrl
            ? { backgroundImage: `url(${user.coverUrl})` }
            : undefined
        }
      >
        <button
          type="button"
          disabled={uploading === 'coverUrl'}
          aria-label="Upload cover banner"
          title="Upload cover banner"
          onClick={() => coverInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low text-xs font-medium shadow-sm transition-colors cursor-pointer disabled:opacity-60"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
          <span>{uploading === 'coverUrl' ? 'Uploading...' : 'Change cover'}</span>
        </button>
      </div>

      <div className="relative z-10 px-6 pb-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pt-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="relative -mt-16 shrink-0 w-24 h-24">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user?.name || 'Profile avatar'}
                  className="w-24 h-24 rounded-full object-cover ring-4 ring-light-surface-container-lowest shadow-md"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-light-secondary-container text-light-on-secondary-container ring-4 ring-light-surface-container-lowest shadow-md flex items-center justify-center text-2xl font-bold">
                  {initials}
                </div>
              )}

              <button
                type="button"
                disabled={uploading === 'avatarUrl'}
                aria-label="Upload profile photo"
                title="Upload profile photo"
                onClick={() => avatarInputRef.current?.click()}
                className="absolute bottom-0 right-0 inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary text-light-on-primary ring-2 ring-light-surface-container-lowest shadow hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-60"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5">
                <h2 className="text-2xl font-semibold text-light-on-surface">
                  {user?.name || 'Developer'}
                </h2>
                <span
                  title="Verified account"
                  className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-light-primary text-light-on-primary text-[11px] font-bold"
                >
                  ✓
                </span>
              </div>
              <p className="text-sm text-light-on-surface-variant capitalize">
                {user?.role || 'Developer'} · DevDesk Workspace
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-light-on-surface-variant pt-0.5">
                <span>{user?.email}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={uploading === 'avatarUrl'}
                onClick={() => avatarInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-on-surface text-light-surface-container-lowest text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60"
              >
                <span>{uploading === 'avatarUrl' ? 'Uploading...' : 'Upload Photo'}</span>
              </button>
              <button
                type="button"
                disabled={uploading === 'coverUrl'}
                onClick={() => coverInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-xs font-medium hover:bg-light-surface-container-low transition-colors cursor-pointer disabled:opacity-60"
              >
                <span>Upload Cover</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {TECH_STACK.map((skill, idx) => (
                <span
                  key={skill}
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    idx === 0
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant'
                  }`}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-light-outline-variant border-y border-light-outline-variant py-4 mb-6">
          <div className="flex flex-col items-center text-center px-4 py-1">
            <span className="text-2xl font-semibold text-light-on-surface tabular-nums">
              {totalTasks}
            </span>
            <span className="text-xs text-light-on-surface-variant">Total Tasks</span>
          </div>
          <div className="flex flex-col items-center text-center px-4 py-1">
            <span className="text-2xl font-semibold text-light-primary tabular-nums">
              {completedProjects}
            </span>
            <span className="text-xs text-light-on-surface-variant">Completed Projects</span>
          </div>
          <div className="flex flex-col items-center text-center px-4 py-1">
            <span className="text-2xl font-semibold text-light-on-surface tabular-nums">
              {String(activeTasks).padStart(2, '0')}
            </span>
            <span className="text-xs text-light-on-surface-variant">Active Tasks</span>
          </div>
          <div className="flex flex-col items-center text-center px-4 py-1">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-semibold text-status-completed tabular-nums">
                {metrics?.totalProjects ?? 0}
              </span>
            </div>
            <span className="text-xs text-light-on-surface-variant">Total Projects</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/kanban"
            className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4 flex items-center justify-between gap-2 hover:border-light-primary transition-colors"
          >
            <div>
              <span className="block text-sm font-semibold text-light-on-surface">
                Kanban Board
              </span>
              <span className="block text-xs text-light-on-surface-variant">
                Track active tasks across columns
              </span>
            </div>
            <span className="w-8 h-8 rounded-full border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-center text-light-primary shrink-0">
              →
            </span>
          </Link>

          <Link
            to="/tasks"
            className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4 flex items-center justify-between gap-2 hover:border-light-primary transition-colors"
          >
            <div>
              <span className="block text-sm font-semibold text-light-on-surface">
                All Tasks &amp; Bugs
              </span>
              <span className="block text-xs text-light-on-surface-variant">
                Search, filter, and triage issues
              </span>
            </div>
            <span className="w-8 h-8 rounded-full border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-center text-light-primary shrink-0">
              →
            </span>
          </Link>

          <Link
            to="/projects"
            className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4 flex items-center justify-between gap-2 hover:border-light-primary transition-colors"
          >
            <div>
              <span className="block text-sm font-semibold text-light-on-surface">
                Manage Projects
              </span>
              <span className="block text-xs text-light-on-surface-variant">
                View timelines and team members
              </span>
            </div>
            <span className="w-8 h-8 rounded-full border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-center text-light-primary shrink-0">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
