import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Alert } from '../common/Alert.jsx';
import { Button } from '../common/Button.jsx';
import { FormInput } from '../common/FormInput.jsx';
import { taskFormSchema } from '../../utils/taskValidation.js';

export function TaskForm({
  task,
  projects,
  projectId,
  onSubmit,
  submitting,
  error,
}) {
  const selectedProject =
    projects.find(
      (project) => project.id === (projectId || task?.project?.id),
    ) || null;

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      type: task?.type || 'Task',
      project: task?.project?.id || projectId || '',
      assignedTo: task?.assignedTo?.id || '',
      priority: task?.priority || 'Medium',
      status: task?.status || 'Todo',
      dueDate: task?.dueDate
        ? new Date(task.dueDate).toISOString().slice(0, 10)
        : '',
    },
  });

  const watchedProjectId = watch('project');
  const watchedProject =
    projects.find((project) => project.id === watchedProjectId) ||
    selectedProject;
  const watchedAssignees = watchedProject
    ? [watchedProject.owner, ...watchedProject.members]
    : [];

  async function submit(values) {
    await onSubmit({
      ...values,
      assignedTo: values.assignedTo || null,
      dueDate: values.dueDate
        ? new Date(`${values.dueDate}T00:00:00.000Z`).toISOString()
        : null,
    });
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="space-y-5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5"
      noValidate
    >
      <Alert message={error} />
      <FormInput
        id="task-title"
        label="Title"
        placeholder="What needs to be done?"
        error={errors.title?.message}
        {...register('title')}
      />
      <div className="space-y-1.5">
        <label
          htmlFor="task-description"
          className="block text-sm font-medium text-light-on-surface"
        >
          Description
        </label>
        <textarea
          id="task-description"
          rows={5}
          className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
          {...register('description')}
        />
        {errors.description && (
          <p className="text-xs text-red-600">{errors.description.message}</p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="task-project"
            className="block text-sm font-medium text-light-on-surface"
          >
            Project
          </label>
          <select
            id="task-project"
            disabled={Boolean(task)}
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-sm"
            {...register('project')}
          >
            <option value="">Select project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          {errors.project && (
            <p className="text-xs text-red-600">{errors.project.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="task-assignee"
            className="block text-sm font-medium text-light-on-surface"
          >
            Assignee
          </label>
          <select
            id="task-assignee"
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-sm"
            {...register('assignedTo')}
          >
            <option value="">Unassigned</option>
            {watchedAssignees.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="task-type"
            className="block text-sm font-medium text-light-on-surface"
          >
            Type
          </label>
          <select
            id="task-type"
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-sm"
            {...register('type')}
          >
            <option value="Task">Task</option>
            <option value="Bug">Bug</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="task-priority"
            className="block text-sm font-medium text-light-on-surface"
          >
            Priority
          </label>
          <select
            id="task-priority"
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-sm"
            {...register('priority')}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="task-status"
            className="block text-sm font-medium text-light-on-surface"
          >
            Status
          </label>
          <select
            id="task-status"
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-sm"
            {...register('status')}
          >
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="In Review">In Review</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
        <FormInput
          id="task-due-date"
          label="Due date"
          type="date"
          error={errors.dueDate?.message}
          {...register('dueDate')}
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit" loading={submitting}>
          {task ? 'Save task' : 'Create task'}
        </Button>
      </div>
    </form>
  );
}
