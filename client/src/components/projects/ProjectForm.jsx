import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Alert } from '../common/Alert.jsx';
import { Button } from '../common/Button.jsx';
import { FormInput } from '../common/FormInput.jsx';
import { projectFormSchema } from '../../utils/projectValidation.js';

const statuses = [
  ['planning', 'Planning'],
  ['active', 'Active'],
  ['on_hold', 'On hold'],
  ['completed', 'Completed'],
];

function toDateInput(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : '';
}

export function ProjectForm({ project, onSubmit, submitting, error }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: project?.name || '',
      description: project?.description || '',
      startDate: toDateInput(project?.startDate),
      deadline: toDateInput(project?.deadline),
      status: project?.status || 'planning',
      progress: project?.progress ?? 0,
    },
  });

  async function submit(values) {
    await onSubmit({
      ...values,
      startDate: values.startDate
        ? new Date(`${values.startDate}T00:00:00.000Z`).toISOString()
        : null,
      deadline: values.deadline
        ? new Date(`${values.deadline}T00:00:00.000Z`).toISOString()
        : null,
    });
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      noValidate
    >
      <Alert message={error} />
      <FormInput
        id="project-name"
        label="Project name"
        placeholder="e.g. DevDesk"
        maxLength={120}
        error={errors.name?.message}
        {...register('name')}
      />
      <div className="space-y-1.5">
        <label
          htmlFor="project-description"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>
        <textarea
          id="project-description"
          rows={4}
          maxLength={2000}
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          {...register('description')}
        />
        {errors.description && (
          <p className="text-xs text-red-600">{errors.description.message}</p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput
          id="project-start-date"
          label="Start date"
          type="date"
          error={errors.startDate?.message}
          {...register('startDate')}
        />
        <FormInput
          id="project-deadline"
          label="Deadline"
          type="date"
          error={errors.deadline?.message}
          {...register('deadline')}
        />
        <div className="space-y-1.5">
          <label
            htmlFor="project-status"
            className="block text-sm font-medium text-slate-700"
          >
            Status
          </label>
          <select
            id="project-status"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            {...register('status')}
          >
            {statuses.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <FormInput
          id="project-progress"
          label="Progress (%)"
          type="number"
          min="0"
          max="100"
          error={errors.progress?.message}
          {...register('progress')}
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit" loading={submitting}>
          {project ? 'Save changes' : 'Create project'}
        </Button>
      </div>
    </form>
  );
}
