import express from "express";
import { loginAdmin, logoutAdmin, handleClientMessage, getAllRecentTasks, addProject, getProjects, getMessages, getTechStacks, createTechStack, updateTechStack, getProject, updateProject, deleteProject } from "../controllers/AdminController.js";
import { jwtAuthenticate } from "../middleware/AuthMiddleware.js";
import { upload } from "../utils/cloudinary.js";

const router = express.Router();

//private
router.post('/admin/login', loginAdmin);
router.post('/admin/logout',jwtAuthenticate, logoutAdmin);
router.post('/admin/projects', jwtAuthenticate, upload.fields([
  { name: "proj_cover_image", maxCount: 1 },
  { name: "proj_screenshots", maxCount: 12 },
]), addProject);
router.get('/admin/projects', jwtAuthenticate, getProjects);
router.get('/admin/projects/:id', jwtAuthenticate, getProject);
router.put('/admin/projects/:id', jwtAuthenticate, upload.fields([
  { name: "proj_cover_image", maxCount: 1 },
  { name: "proj_screenshots", maxCount: 12 },
]), updateProject);
router.delete('/admin/projects/:id', jwtAuthenticate, deleteProject);
router.get('/admin/tech-stacks', jwtAuthenticate, getTechStacks);
router.post('/admin/tech-stacks', jwtAuthenticate, createTechStack);
router.put('/admin/tech-stacks/:id', jwtAuthenticate, updateTechStack);

router.get('/admin/recent-tasks',jwtAuthenticate, getAllRecentTasks);
router.get('/admin/messages', jwtAuthenticate, getMessages);

//public
router.get('/projects', getProjects);
router.get('/projects/:id', getProject);

router.post('/admin/add-contact', handleClientMessage);

export default router;