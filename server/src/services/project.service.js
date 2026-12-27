import { getEffectivePlan } from '../config/planCatalog.js';
import { Project } from '../models/Project.model.js';
import { Task } from '../models/Task.model.js';
import { User } from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';

function idOf(value) {
  return value?._id?.toString() || value?.toString();
}

function serializeProject(project) {
  const person = (user) => ({
    id: idOf(user),
    name: user.name,
    email: user.email,
  });

  return {
    id: idOf(project),
    name: project.name,
    description: project.description,
    owner: project.owner?.name ? person(project.owner) : idOf(project.owner),
    members: (project.members || []).map((member) =>
      member?.name ? person(member) : idOf(member),
    ),
    startDate: project.startDate,
    deadline: project.deadline,
    status: project.status,
    progress: project.progress,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}

async function findVisibleProject(projectId, userId) {
  const project = await Project.findById(projectId)
    .populate('owner', 'name email')
    .populate('members', 'name email');

  if (
    !project ||
    (idOf(project.owner) !== idOf(userId) &&
      !(project.members || []).some((member) => idOf(member) === idOf(userId)))
  ) {
    throw new AppError('Project not found.', 404);
  }

  return project;
}

function requireOwner(project, userId) {
  if (idOf(project.owner) !== idOf(userId)) {
    throw new AppError('Only the project owner can make this change.', 403);
  }
}

export async function createProject(input, ownerId) {
  const owner = await User.findById(ownerId);
  const plan = getEffectivePlan(owner);
  if (plan.entitlements.maxProjects !== null) {
    const ownedCount = await Project.countDocuments({ owner: ownerId });
    if (ownedCount >= plan.entitlements.maxProjects) {
      throw new AppError(
        `Your ${plan.name} plan allows up to ${plan.entitlements.maxProjects} projects. Upgrade to Pro Team for unlimited projects.`,
        403,
      );
    }
  }

  const project = await Project.create({ ...input, owner: ownerId });
  return serializeProject(project);
}

export async function listProjects(userId) {
  const projects = await Project.find({
    $or: [{ owner: userId }, { members: userId }],
  })
    .populate('owner', 'name email')
    .populate('members', 'name email')
    .sort({ updatedAt: -1 });

  return projects.map(serializeProject);
}

export async function getProject(projectId, userId) {
  return serializeProject(await findVisibleProject(projectId, userId));
}

export async function updateProject(projectId, userId, changes) {
  const project = await findVisibleProject(projectId, userId);
  requireOwner(project, userId);

  const startDate =
    changes.startDate === undefined ? project.startDate : changes.startDate;
  const deadline =
    changes.deadline === undefined ? project.deadline : changes.deadline;
  if (startDate && deadline && new Date(deadline) < new Date(startDate)) {
    throw new AppError('Deadline cannot be before the start date.', 400);
  }

  Object.assign(project, changes);
  await project.save();
  return serializeProject(project);
}

export async function deleteProject(projectId, userId) {
  const project = await findVisibleProject(projectId, userId);
  requireOwner(project, userId);

  const hasTasks = await Task.exists({ project: project._id });
  if (hasTasks) {
    throw new AppError(
      'Project cannot be deleted while it contains tasks.',
      409,
    );
  }

  await project.deleteOne();
}

export async function addProjectMember(projectId, userId, email) {
  const project = await findVisibleProject(projectId, userId);
  requireOwner(project, userId);

  const member = await User.findOne({ email });
  if (!member) {
    throw new AppError('No account found for that email address.', 404);
  }
  if (idOf(member) === idOf(project.owner)) {
    throw new AppError('The project owner is already a project member.', 409);
  }
  if (
    (project.members || []).some((existing) => idOf(existing) === idOf(member))
  ) {
    throw new AppError('This user is already a project member.', 409);
  }

  const owner = await User.findById(idOf(project.owner));
  const plan = getEffectivePlan(owner);
  if (
    plan.entitlements.maxMembersPerProject !== null &&
    (project.members || []).length >= plan.entitlements.maxMembersPerProject
  ) {
    throw new AppError(
      `Your ${plan.name} plan allows up to ${plan.entitlements.maxMembersPerProject} members per project. Upgrade your plan to add more members.`,
      403,
    );
  }

  project.members.push(member._id);
  await project.save();
  await project.populate('owner', 'name email');
  await project.populate('members', 'name email');
  return serializeProject(project);
}

export async function removeProjectMember(projectId, userId, memberId) {
  const project = await findVisibleProject(projectId, userId);
  requireOwner(project, userId);

  const memberIndex = project.members.findIndex(
    (member) => idOf(member) === idOf(memberId),
  );
  if (memberIndex === -1) {
    throw new AppError('Project member not found.', 404);
  }

  project.members.splice(memberIndex, 1);
  await project.save();
  await project.populate('owner', 'name email');
  await project.populate('members', 'name email');
  return serializeProject(project);
}
