import {
  addClientMessage,
  addNewActivityLog,
  getAllRecentTask,
  addNewProject,
  getAllProjects,
  getAllMessages,
  getAllTechStacks,
  addTechStack,
  updateTechStackById,
  techStackCategories,
  getProjectById,
  updateProjectById,
  deleteProjectById,
} from "../models/AdminModel.js";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt.js";
import { upload, uploadToCloudinary } from "../utils/cloudinary.js";

const isProduction = process.env.NODE_ENV === "production";

export const loginAdmin = async (req, res) => {
  try {
    const { secretKey } = req.body;

    if (secretKey != process.env.SECRET_KEY) {
      return res
        .status(401)
        .json({ message: "Secret key incorrect", success: false });
    }

    const accessToken = generateAccessToken({
      role: "admin",
    });

    const refreshToken = generateRefreshToken({
      role: "admin",
    });

    const accessCookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "None" : "Lax",
      maxAge: 5 * 60 * 1000,
      path: "/",
    };

    const refreshCookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "None" : "Lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    };

    res.cookie("access_token", accessToken, accessCookieOptions);
    res.cookie("refresh_token", refreshToken, refreshCookieOptions);

    res.status(200).json({
      message: "Login successfully!",
      success: true,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ error: "Error in logging admin", success: false });
  }
};

export const logoutAdmin = async (req, res) => {
  try {
    res.cookie("access_token", "", {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "None" : "Lax",
      maxAge: 0,
      path: "/",
    });

    res.cookie("refresh_token", "", {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "None" : "Lax",
      maxAge: 0,
      path: "/",
    });

    res.status(200).json({
      message: "Logged out successfully!",
      success: true,
      role: "admin",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Logout failed",
      error: error.message,
      success: false,
    });
  }
};

export const handleClientMessage = async (req, res) => {
  try {
    const { fname, lname, email, message } = req.body;

    const newMessage = await addClientMessage({
      fname,
      lname,
      email,
      message,
    });

    const action_type = "Received new client message";
    const description = `sir/maam ${fname + " " + lname} sent you a message`;
    const target_table = "Contacts";

    const newActivityLog = await addNewActivityLog({
      action_type,
      description,
      target_table,
    });

    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: newMessage,
      activityLog: newActivityLog,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ message: "Error in receiving message " + error });
  }
};

export const getAllRecentTasks = async (req, res) => {
  try {
    const recentTasks = await getAllRecentTask();

    if (recentTasks) {
      res.status(201).json({
        message: "Successfully received all recent tasks",
        data: recentTasks,
      });
    }
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ message: "Error in getting all recent tasks" + error });
  }
};

export const addProject = async (req, res) => {
  try {
    const name = (req.body.name || req.body.proj_title || "").trim();
    const subtitle = (req.body.subtitle || "").trim();
    const shortDescription = (req.body.short_description || req.body.description || req.body.proj_description || "").trim();
    const overview = typeof req.body.overview === "string" ? req.body.overview : shortDescription;
    const projectType = (req.body.project_type || "Personal Project").trim();
    const deployment = (req.body.deployment || "Unavailable").trim();
    const liveUrl = (req.body.live_url || req.body.proj_link || "").trim();
    const year = req.body.year ? Number(req.body.year) : null;
    const status = (req.body.status || "Completed").trim();
    const isResponsive = req.body.is_responsive === true || req.body.is_responsive === "true";
    const isPublished = req.body.is_published === undefined
      ? true
      : req.body.is_published === true || req.body.is_published === "true";
    const techStack = Array.isArray(req.body.tech_stack)
      ? req.body.tech_stack
      : req.body.tech_stack ? [req.body.tech_stack] : [];
    let features = [];
    let links = [];
    try { features = req.body.features ? JSON.parse(req.body.features) : []; } catch {}
    try { links = req.body.links ? JSON.parse(req.body.links) : []; } catch {}

    if (isPublished && (!name || !shortDescription)) {
      return res.status(400).json({
        success: false,
        message: "Project name and short description are required",
      });
    }
    if (isPublished && deployment === "Live / Deployed" && !liveUrl) {
      return res.status(400).json({ success: false, message: "Live URL is required for deployed projects" });
    }
    if (isPublished && liveUrl) {
      try { new URL(liveUrl); } catch {
        return res.status(400).json({ success: false, message: "Live URL must be a valid URL" });
      }
    }
    for (const link of isPublished ? links : []) {
      if (!link.label?.trim() || !link.url?.trim()) {
        return res.status(400).json({ success: false, message: "Every additional link needs a label and URL" });
      }
      try { new URL(link.url); } catch {
        return res.status(400).json({ success: false, message: "Additional links must use valid URLs" });
      }
    }
    for (const feature of isPublished ? features : []) {
      if (!feature.title?.trim() || !feature.description?.trim()) {
        return res.status(400).json({ success: false, message: "Every feature needs a title and description" });
      }
    }

    let thumbnail = process.env.DEFAULT_COVER_IMAGE_URL || null;
    const uploadProjectName = name.replace(/\s+/g, "_") || "draft_project";
    if (req.files?.proj_cover_image?.[0]) {
      const uploadResult = await uploadToCloudinary(
        req.files.proj_cover_image[0].buffer,
        "Portfolio-Project-Images",
        uploadProjectName,
      );
      thumbnail = uploadResult?.secure_url ?? uploadResult?.url ?? thumbnail;
    }
    const screenshots = [];
    for (const [index, file] of (req.files?.proj_screenshots || []).entries()) {
      const uploadResult = await uploadToCloudinary(
        file.buffer,
        "Portfolio-Project-Screenshots",
        `${uploadProjectName}_screenshot_${index + 1}`,
      );
      screenshots.push(uploadResult?.secure_url ?? uploadResult?.url);
    }

    const project = await addNewProject({
      name, subtitle, shortDescription, overview, projectType, deployment,
      liveUrl, year, status, isResponsive, isPublished, thumbnail,
      techStack: techStack.filter(Boolean),
      features, links, screenshots,
    });

    const action_type = isPublished ? "Added new project" : "Saved project draft";
    const description = isPublished
      ? `You added a new project titled "${name}" to your portfolio.`
      : `You saved "${name || "Untitled project"}" as a draft.`;
    const target_table = "Projects";
    await addNewActivityLog({
      action_type,
      description,
      target_table,
    })

    return res.status(201).json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Error in adding project",
      success: false,
    });
  }
};

export const getProjects = async (req, res) => {
  try {
    const includeUnpublished = req.originalUrl.includes("/admin/");
    const projects = await getAllProjects(includeUnpublished);

    res.status(200).json({
      success: true,
      data: projects
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Error in getting all the projects",
      success: false,
    })
  }
}

export const getProject = async (req, res) => {
  try {
    const includeUnpublished = req.originalUrl.includes("/admin/");
    const project = await getProjectById(req.params.id, includeUnpublished);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    return res.status(200).json({ success: true, data: project });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Error in getting project" });
  }
};

export const updateProject = async (req, res) => {
  try {
    const existing = await getProjectById(req.params.id, true);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    const name = (req.body.name || req.body.proj_title || existing.name || "").trim();
    const subtitle = (req.body.subtitle ?? existing.subtitle ?? "").trim();
    const shortDescription = (req.body.short_description ?? req.body.description ?? existing.short_description ?? "").trim();
    const overview = typeof req.body.overview === "string"
      ? req.body.overview
      : existing.overview ?? shortDescription;
    const projectType = (req.body.project_type || existing.project_type || "Personal Project").trim();
    const deployment = (req.body.deployment || existing.deployment || "Unavailable").trim();
    const liveUrl = (req.body.live_url ?? req.body.proj_link ?? existing.live_url ?? "").trim();
    const year = req.body.year !== undefined ? (req.body.year ? Number(req.body.year) : null) : existing.year;
    const status = (req.body.status || existing.status || "Completed").trim();
    const isResponsive = req.body.is_responsive !== undefined
      ? req.body.is_responsive === true || req.body.is_responsive === "true"
      : Boolean(existing.is_responsive);
    const isPublished = req.body.is_published !== undefined
      ? req.body.is_published === true || req.body.is_published === "true"
      : Boolean(existing.is_published);
    let techStack = existing.techstacks || [];
    if (req.body.tech_stack !== undefined) {
      techStack = Array.isArray(req.body.tech_stack) ? req.body.tech_stack : req.body.tech_stack ? [req.body.tech_stack] : [];
    }
    let features = existing.features || [];
    let links = existing.links || [];
    let screenshots = existing.screenshots || [];
    try { if (req.body.features !== undefined) features = JSON.parse(req.body.features); } catch {}
    try { if (req.body.links !== undefined) links = JSON.parse(req.body.links); } catch {}
    try { if (req.body.screenshots !== undefined) screenshots = JSON.parse(req.body.screenshots); } catch {}

    if (isPublished && (!name || !shortDescription)) {
      return res.status(400).json({ success: false, message: "Project name and short description are required" });
    }
    if (isPublished && deployment === "Live / Deployed" && !liveUrl) {
      return res.status(400).json({ success: false, message: "Live URL is required for deployed projects" });
    }
    if (isPublished && liveUrl) {
      try { new URL(liveUrl); } catch {
        return res.status(400).json({ success: false, message: "Live URL must be a valid URL" });
      }
    }
    for (const link of isPublished ? links : []) {
      try { new URL(link.url); } catch {
        return res.status(400).json({ success: false, message: "Additional links must use valid URLs" });
      }
    }
    for (const feature of isPublished ? features : []) {
      if (!feature.title?.trim() || !feature.description?.trim()) {
        return res.status(400).json({ success: false, message: "Every feature needs a title and description" });
      }
    }

    let thumbnail = existing.image || existing.thumbnail || null;
    const uploadProjectName = name.replace(/\s+/g, "_") || `project_${req.params.id}`;
    if (req.files?.proj_cover_image?.[0]) {
      const uploadResult = await uploadToCloudinary(
        req.files.proj_cover_image[0].buffer,
        "Portfolio-Project-Images",
        uploadProjectName,
      );
      thumbnail = uploadResult?.secure_url ?? uploadResult?.url ?? thumbnail;
    }
    for (const [index, file] of (req.files?.proj_screenshots || []).entries()) {
      const uploadResult = await uploadToCloudinary(
        file.buffer,
        "Portfolio-Project-Screenshots",
        `${uploadProjectName}_screenshot_${index + 1}_${Date.now()}`,
      );
      screenshots.push(uploadResult?.secure_url ?? uploadResult?.url);
    }

    const project = await updateProjectById(req.params.id, {
      name, subtitle, shortDescription, overview, projectType, deployment, liveUrl,
      year, status, isResponsive, isPublished, thumbnail,
      techStack: techStack.filter(Boolean), features, links, screenshots,
    });
    await addNewActivityLog({
      action_type: isPublished ? "Updated project" : "Updated project draft",
      description: isPublished
        ? `You updated "${name}".`
        : `You saved "${name || "Untitled project"}" as a draft.`,
      target_table: "Projects",
    });
    return res.status(200).json({ success: true, data: project });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Error in updating project" });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const deleted = await deleteProjectById(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Project not found" });
    await addNewActivityLog({
      action_type: "Deleted project",
      description: `You deleted "${deleted.name || deleted.title}".`,
      target_table: "Projects",
    });
    return res.status(200).json({ success: true, data: deleted });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Error in deleting project" });
  }
};

export const getMessages = async (req, res) => {
  try {
    const contacts = await getAllMessages();

    res.status(200).json({
      success: true,
      data: contacts
    })

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Error in getting all messages/contacts",
      success: false,
    })
  }
}

export const getTechStacks = async (req, res) => {
  try {
    const techStacks = await getAllTechStacks();
    return res.status(200).json({ success: true, data: techStacks });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Error in getting tech stacks",
      success: false,
    });
  }
};

export const createTechStack = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const category = typeof req.body.category === "string" ? req.body.category.trim() : "";
    const label = typeof req.body.label === "string" ? req.body.label.trim() : "";
    if (!name || !category || !label || !techStackCategories.includes(category)) {
      return res.status(400).json({
        message: "Technology name, valid category, and label are required",
        success: false,
      });
    }

    const techStack = await addTechStack({ name, category, label });
    return res.status(201).json({ success: true, data: techStack });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Error in adding tech stack",
      success: false,
    });
  }
};

export const updateTechStack = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const category = typeof req.body.category === "string" ? req.body.category.trim() : "";
    const label = typeof req.body.label === "string" ? req.body.label.trim() : "";
    if (!Number.isInteger(id) || id < 1 || !name || !category || !label || !techStackCategories.includes(category)) {
      return res.status(400).json({
        message: "Technology name, valid category, and label are required",
        success: false,
      });
    }

    const techStack = await updateTechStackById(id, { name, category, label });
    if (!techStack) {
      return res.status(404).json({ message: "Technology not found", success: false });
    }
    return res.status(200).json({ success: true, data: techStack });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "A technology with that name already exists", success: false });
    }
    console.log(error);
    return res.status(500).json({
      message: "Error in updating tech stack",
      success: false,
    });
  }
};
