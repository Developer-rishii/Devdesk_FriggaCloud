import {
  addProjectMember,
  createProject,
  deleteProject,
  getProject,
  listProjects,
  removeProjectMember,
  updateProject,
} from '../services/project.service.js';
import {
  addProjectMemberSchema,
  createProjectSchema,
  projectIdSchema,
  updateProjectSchema,
} from '../validators/project.validator.js';

export async function create(req, res, next) {
  try {
    const input = createProjectSchema.parse(req.body);
    const project = await createProject(input, req.user._id);
    res.status(201).json({ project });
  } catch (error) {
    next(error);
  }
}

export async function list(req, res, next) {
  try {
    const projects = await listProjects(req.user._id);
    res.status(200).json({ projects });
  } catch (error) {
    next(error);
  }
}

export async function details(req, res, next) {
  try {
    const { id } = projectIdSchema.parse(req.params);
    const project = await getProject(id, req.user._id);
    res.status(200).json({ project });
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    const { id } = projectIdSchema.parse(req.params);
    const changes = updateProjectSchema.parse(req.body);
    const project = await updateProject(id, req.user._id, changes);
    res.status(200).json({ project });
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    const { id } = projectIdSchema.parse(req.params);
    await deleteProject(id, req.user._id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

export async function addMember(req, res, next) {
  try {
    const { id } = projectIdSchema.parse(req.params);
    const { email } = addProjectMemberSchema.parse(req.body);
    const project = await addProjectMember(id, req.user._id, email);
    res.status(200).json({ project });
  } catch (error) {
    next(error);
  }
}

export async function removeMember(req, res, next) {
  try {
    const { id } = projectIdSchema.parse(req.params);
    const { id: memberId } = projectIdSchema.parse({
      id: req.params.memberId,
    });
    const project = await removeProjectMember(id, req.user._id, memberId);
    res.status(200).json({ project });
  } catch (error) {
    next(error);
  }
}
