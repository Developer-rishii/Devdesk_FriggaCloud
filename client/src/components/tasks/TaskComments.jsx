import React from 'react';
import { useEffect, useState } from 'react';
import { Alert } from '../common/Alert.jsx';
import { Button } from '../common/Button.jsx';
import { getApiErrorMessage } from '../../services/api.js';
import {
  createTaskComment,
  deleteTaskComment,
  fetchTaskComments,
} from '../../services/taskService.js';

const MAX_COMMENT_LENGTH = 2000;

export function TaskComments({ taskId, userId }) {
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchTaskComments(taskId)
      .then((items) => {
        if (active) setComments(items);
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
  }, [taskId]);

  async function handleSubmit(event) {
    event.preventDefault();
    const content = body.trim();
    if (!content || content.length > MAX_COMMENT_LENGTH) {
      setError(
        content
          ? `Comment cannot exceed ${MAX_COMMENT_LENGTH} characters.`
          : 'Comment cannot be empty.',
      );
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const comment = await createTaskComment(taskId, content);
      setComments((current) => [...current, comment]);
      setBody('');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(commentId) {
    setError('');
    setDeletingId(commentId);
    try {
      await deleteTaskComment(commentId);
      setComments((current) =>
        current.filter((comment) => comment.id !== commentId),
      );
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5">
      <div>
        <h2 className="font-semibold text-light-on-surface">Comments</h2>
        <p className="mt-1 text-sm text-light-on-surface-variant">
          Discuss this task with the project.
        </p>
      </div>

      <Alert message={error} />

      {loading ? (
        <p className="py-4 text-sm text-light-on-surface-variant" role="status">
          Loading comments...
        </p>
      ) : comments.length === 0 ? (
        <p className="rounded-lg bg-light-surface-container-low p-4 text-sm text-light-on-surface-variant">
          No comments yet. Start the conversation.
        </p>
      ) : (
        <ul className="divide-y divide-light-outline-variant">
          {comments.map((comment) => (
            <li key={comment.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="text-sm font-semibold text-light-on-surface">
                      {comment.author.name}
                    </span>
                    <time
                      dateTime={comment.createdAt}
                      className="text-xs text-light-on-surface-variant"
                    >
                      {new Date(comment.createdAt).toLocaleString()}
                    </time>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-light-on-surface-variant">
                    {comment.body}
                  </p>
                </div>
                {comment.author.id === userId && (
                  <Button
                    variant="secondary"
                    className="shrink-0 text-red-700"
                    loading={deletingId === comment.id}
                    onClick={() => handleDelete(comment.id)}
                  >
                    Delete
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-3 border-t border-light-outline-variant pt-4"
      >
        <label
          htmlFor="task-comment-body"
          className="block text-sm font-medium text-light-on-surface"
        >
          Add a comment
        </label>
        <textarea
          id="task-comment-body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          maxLength={MAX_COMMENT_LENGTH}
          rows={3}
          placeholder="Write a comment..."
          className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-light-on-surface-variant">
            {body.length}/{MAX_COMMENT_LENGTH}
          </span>
          <Button type="submit" loading={submitting}>
            Post comment
          </Button>
        </div>
      </form>
    </section>
  );
}
