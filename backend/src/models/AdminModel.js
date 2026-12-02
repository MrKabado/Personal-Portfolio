import { pool } from "../config/db.js";

export const techStackCategories = [
  "Frontend",
  "Backend",
  "Database",
  "UI Frameworks and Styling",
  "Authentication and Security",
  "APIs and Integrations",
  "Development Tools",
  "Deployment and Hosting",
  "Other",
];

const defaultTechStacks = [
  { name: "Next.js", category: "Frontend", label: "React Framework" },
  { name: "Express", category: "Backend", label: "Web Framework" },
  { name: "Tailwind CSS", category: "UI Frameworks and Styling", label: "CSS Framework" },
  { name: "shadcn/ui", category: "UI Frameworks and Styling", label: "Component Library" },
  { name: "MongoDB", category: "Database", label: "Document Database" },
  { name: "Neon", category: "Database", label: "Serverless PostgreSQL" },
  { name: "React", category: "Frontend", label: "UI Library" },
  { name: "HTML", category: "Frontend", label: "Markup Language" },
  { name: "CSS", category: "UI Frameworks and Styling", label: "Stylesheet Language" },
  { name: "JavaScript", category: "Frontend", label: "Programming Language" },
  { name: "TypeScript", category: "Frontend", label: "Typed Programming Language" },
  { name: "Vue.js 3", category: "Frontend", label: "Progressive JavaScript Framework" },
  { name: "Quasar Framework", category: "Frontend", label: "Vue.js Framework" },
  { name: "Vite", category: "Development Tools", label: "Frontend Build Tool" },
  { name: "PHP", category: "Backend", label: "Server-side Programming Language" },
  { name: "Laravel", category: "Backend", label: "PHP Framework" },
  { name: "REST API", category: "APIs and Integrations", label: "HTTP API Architecture" },
  { name: "MySQL", category: "Database", label: "Relational Database" },
  { name: "MariaDB", category: "Database", label: "Relational Database" },
  { name: "TiDB Cloud", category: "Database", label: "Cloud Database Service" },
  { name: "Quasar UI", category: "UI Frameworks and Styling", label: "UI Component Library" },
  { name: "Laravel Sanctum", category: "Authentication and Security", label: "Laravel Authentication Package" },
  { name: "Bearer Token Authentication", category: "Authentication and Security", label: "Token-Based Authentication Method" },
  { name: "Docker", category: "Development Tools", label: "Containerization" },
  { name: "Docker Compose", category: "Development Tools", label: "Container Orchestration" },
  { name: "Node.js", category: "Development Tools", label: "JavaScript Runtime" },
  { name: "npm", category: "Development Tools", label: "Package Manager" },
  { name: "Git", category: "Development Tools", label: "Version Control" },
  { name: "GitHub", category: "Development Tools", label: "Code Hosting and Collaboration" },
  { name: "Postman", category: "Development Tools", label: "API Testing Tool" },
  { name: "ESLint", category: "Development Tools", label: "JavaScript Linter" },
  { name: "Prettier", category: "Development Tools", label: "Code Formatter" },
  { name: "VS Code", category: "Development Tools", label: "Code Editor" },
  { name: "Render", category: "Deployment and Hosting", label: "Cloud Application Hosting Platform" },
  { name: "Vercel", category: "Deployment and Hosting", label: "Frontend Hosting Platform" },
  { name: "Leaflet", category: "APIs and Integrations", label: "Interactive Mapping Library" },
  { name: "Capacitor", category: "APIs and Integrations", label: "Cross-Platform Native Runtime" },
  { name: "Quasar Icons / Material Icons", category: "UI Frameworks and Styling", label: "Icon Libraries" },
];

const legacyTechNameAliases = [
  { alias: "React.js", canonical: "React" },
  { alias: "TailwindCSS", canonical: "Tailwind CSS" },
  { alias: "ShadCN", canonical: "shadcn/ui" },
  { alias: "Javascript", canonical: "JavaScript" },
  { alias: "Typescript", canonical: "TypeScript" },
];

const projectSpecificLabelReplacements = [
  { name: "TiDB Cloud", oldLabel: "Cloud Database Service (explored)", label: "Cloud Database Service" },
  { name: "Laravel Sanctum", oldLabel: "CareerConnect authentication (planned)", label: "Laravel Authentication Package" },
  { name: "Bearer Token Authentication", oldLabel: "CareerConnect authentication (planned)", label: "Token-Based Authentication Method" },
  { name: "Render", oldLabel: "Backend Hosting (TaskTracker)", label: "Cloud Application Hosting Platform" },
  { name: "Vercel", oldLabel: "Hosting Platform (not confirmed for these projects)", label: "Frontend Hosting Platform" },
  { name: "Leaflet", oldLabel: "Interactive Maps (CareerConnect)", label: "Interactive Mapping Library" },
  { name: "Capacitor", oldLabel: "Native App Bridge (explored for TaskTracker)", label: "Cross-Platform Native Runtime" },
];

let techStacksInitialization;

const initializeTechStacksTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tech_stacks (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT,
      label TEXT
    );
  `);
  await pool.query(`
    ALTER TABLE tech_stacks ADD COLUMN IF NOT EXISTS category TEXT;
    ALTER TABLE tech_stacks ADD COLUMN IF NOT EXISTS label TEXT;
  `);
  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS tech_stacks_name_lower_unique
    ON tech_stacks (LOWER(name));
  `);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const { alias, canonical } of legacyTechNameAliases) {
      const aliasResult = await client.query(
        "SELECT id, category, label FROM tech_stacks WHERE LOWER(name) = LOWER($1) LIMIT 1",
        [alias],
      );
      if (aliasResult.rows[0]) {
        const canonicalResult = await client.query(
          "SELECT id FROM tech_stacks WHERE LOWER(name) = LOWER($1) LIMIT 1",
          [canonical],
        );
        if (canonicalResult.rows[0]) {
          await client.query(
            `UPDATE tech_stacks
             SET category = COALESCE(category, $1), label = COALESCE(label, $2)
             WHERE id = $3`,
            [aliasResult.rows[0].category, aliasResult.rows[0].label, canonicalResult.rows[0].id],
          );
          await client.query("DELETE FROM tech_stacks WHERE id = $1", [aliasResult.rows[0].id]);
        } else {
          await client.query(
            "UPDATE tech_stacks SET name = $1 WHERE id = $2",
            [canonical, aliasResult.rows[0].id],
          );
        }
      }
      await replaceTechStackReferences(client, alias, canonical);
    }

    await client.query(
      `INSERT INTO tech_stacks (name, category, label)
       SELECT name, category, label
       FROM UNNEST($1::TEXT[], $2::TEXT[], $3::TEXT[]) AS defaults(name, category, label)
       ON CONFLICT DO NOTHING;`,
      [
        defaultTechStacks.map((tech) => tech.name),
        defaultTechStacks.map((tech) => tech.category),
        defaultTechStacks.map((tech) => tech.label),
      ],
    );
    await client.query(
      `UPDATE tech_stacks AS existing
       SET category = COALESCE(existing.category, defaults.category),
           label = COALESCE(existing.label, defaults.label)
       FROM UNNEST($1::TEXT[], $2::TEXT[], $3::TEXT[]) AS defaults(name, category, label)
       WHERE LOWER(existing.name) = LOWER(defaults.name)
         AND (existing.category IS NULL OR existing.label IS NULL);`,
      [
        defaultTechStacks.map((tech) => tech.name),
        defaultTechStacks.map((tech) => tech.category),
        defaultTechStacks.map((tech) => tech.label),
      ],
    );
    for (const { name, oldLabel, label } of projectSpecificLabelReplacements) {
      await client.query(
        `UPDATE tech_stacks
         SET label = $1
         WHERE LOWER(name) = LOWER($2) AND label = $3`,
        [label, name, oldLabel],
      );
    }

    const projects = await client.query(
      "SELECT techstacks FROM projects WHERE techstacks IS NOT NULL",
    );
    const legacyNames = [...new Set(projects.rows.flatMap(({ techstacks }) =>
      parseJsonArray(techstacks)
        .map((technology) => typeof technology === "string" ? technology : technology?.name)
        .filter((name) => typeof name === "string" && name.trim()),
    ))];
    if (legacyNames.length) {
      await client.query(
        `INSERT INTO tech_stacks (name)
         SELECT UNNEST($1::TEXT[])
         ON CONFLICT DO NOTHING;`,
        [legacyNames],
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const ensureTechStacksTable = () => {
  if (!techStacksInitialization) {
    techStacksInitialization = initializeTechStacksTable().catch((error) => {
      techStacksInitialization = undefined;
      throw error;
    });
  }
  return techStacksInitialization;
};

const parseJsonArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const replaceTechStackReferences = async (client, oldName, newName) => {
  const projects = await client.query(
    "SELECT id, techstacks FROM projects WHERE techstacks IS NOT NULL",
  );
  for (const project of projects.rows) {
    let technologies;
    try {
      technologies = Array.isArray(project.techstacks)
        ? project.techstacks
        : JSON.parse(project.techstacks);
    } catch {
      continue;
    }
    if (!Array.isArray(technologies)) continue;

    let changed = false;
    const updatedTechnologies = technologies.map((technology) => {
      if (typeof technology === "string" && technology.toLowerCase() === oldName.toLowerCase()) {
        changed = true;
        return newName;
      }
      if (technology && typeof technology === "object" && technology.name?.toLowerCase() === oldName.toLowerCase()) {
        changed = true;
        return { ...technology, name: newName };
      }
      return technology;
    });
    if (changed) {
      await client.query(
        "UPDATE projects SET techstacks = $1 WHERE id = $2",
        [JSON.stringify(updatedTechnologies), project.id],
      );
    }
  }
};

export const ensureProjectSchema = async () => {
  await pool.query(`
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS name TEXT;
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS short_description TEXT;
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS subtitle TEXT;
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS overview TEXT;
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS project_type TEXT;
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS deployment TEXT;
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS live_url TEXT;
    ALTER TABLE projects ALTER COLUMN web_link DROP NOT NULL;
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS year INTEGER;
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS status TEXT;
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS is_responsive BOOLEAN DEFAULT FALSE;
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT TRUE;
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();
  `);
  await pool.query(`
    UPDATE projects
    SET name = COALESCE(name, title),
        short_description = COALESCE(short_description, description),
        subtitle = COALESCE(subtitle, ''),
        overview = COALESCE(overview, description),
        project_type = COALESCE(project_type, 'Personal Project'),
        deployment = COALESCE(deployment,
          CASE WHEN NULLIF(web_link, '') IS NOT NULL THEN 'Live / Deployed' ELSE 'Unavailable' END),
        live_url = COALESCE(live_url, web_link),
        status = COALESCE(status, 'Completed'),
        is_published = COALESCE(is_published, TRUE)
    WHERE name IS NULL OR short_description IS NULL OR subtitle IS NULL
       OR overview IS NULL OR project_type IS NULL OR deployment IS NULL
       OR status IS NULL OR is_published IS NULL;
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS project_features (
      id SERIAL PRIMARY KEY,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS project_links (
      id SERIAL PRIMARY KEY,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS project_images (
      id SERIAL PRIMARY KEY,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      image_path TEXT NOT NULL,
      image_type TEXT NOT NULL DEFAULT 'screenshot',
      sort_order INTEGER NOT NULL DEFAULT 0
    );
  `);
};

export const getAllTechStacks = async () => {
  await ensureTechStacksTable();
  const result = await pool.query(
    "SELECT id, name, category, label FROM tech_stacks ORDER BY LOWER(name), name;",
  );
  return result.rows;
};

export const addTechStack = async ({ name, category, label }) => {
  await ensureTechStacksTable();
  const result = await pool.query(
    `INSERT INTO tech_stacks (name, category, label)
     VALUES ($1, $2, $3)
     ON CONFLICT ((LOWER(name)))
     DO UPDATE SET category = EXCLUDED.category, label = EXCLUDED.label
     RETURNING id, name, category, label;`,
    [name, category, label],
  );
  return result.rows[0];
};

export const updateTechStackById = async (id, { name, category, label }) => {
  await ensureTechStacksTable();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const existingResult = await client.query(
      "SELECT id, name FROM tech_stacks WHERE id = $1",
      [id],
    );
    const existing = existingResult.rows[0];
    if (!existing) {
      await client.query("ROLLBACK");
      return null;
    }

    const result = await client.query(
      `UPDATE tech_stacks
       SET name = $1, category = $2, label = $3
       WHERE id = $4
       RETURNING id, name, category, label;`,
      [name, category, label, id],
    );

    if (existing.name.toLowerCase() !== name.toLowerCase()) {
      await replaceTechStackReferences(client, existing.name, name);
    }

    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getAllRecentTask = async () => {
  const result = await pool.query("SELECT * FROM activity_log");
  return result.rows;
}

export const addClientMessage = async ({fname, lname, email, message}) => {
  const query = `
    INSERT INTO contacts (fname, lname, email, message)
    VALUES ($1, $2, $3, $4)
    RETURNING *;
  `

  const values = [fname, lname, email, message];
  const result = await pool.query(query, values);

  return result.rows[0];
}

export const addNewActivityLog = async ({action_type, description, target_table}) => {
  const query = `
    INSERT INTO activity_log (action_type, description, target_table)
    VALUES ($1, $2, $3)
    RETURNING *;
  `
  const values = [action_type, description, target_table];
  const result = await pool.query(query, values);

  return result.rows[0];
}

const getTechStackDetails = async (value) => {
  await ensureTechStacksTable();
  const names = parseJsonArray(value)
    .map((tech) => (typeof tech === "string" ? tech : tech?.name))
    .filter((name) => typeof name === "string" && name.trim());
  if (!names.length) return [];

  const result = await pool.query(
    `SELECT LOWER(name) AS normalized_name, name, category, label
     FROM tech_stacks
     WHERE LOWER(name) = ANY($1::TEXT[]);`,
    [names.map((name) => name.toLowerCase())],
  );
  const records = new Map(result.rows.map((tech) => [tech.normalized_name, tech]));

  return names.map((name) => {
    const record = records.get(name.toLowerCase());
    return {
      name: record?.name || name,
      category: record?.category || null,
      label: record?.label || null,
    };
  });
};

export const addNewProject = async ({
  name, subtitle, shortDescription, overview, projectType, deployment,
  liveUrl, year, status, isResponsive, isPublished, thumbnail,
  techStack, features, links, screenshots,
}) => {
  await ensureProjectSchema();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(`
      INSERT INTO projects (
        title, name, description, short_description, subtitle, overview,
        project_type, deployment, live_url, web_link, year, status,
        is_responsive, is_published, image, techstacks
      )
      VALUES ($1::text,$1::text,$2::text,$2::text,$3,$4,$5,$6,$7::text,$7::text,$8,$9,$10,$11,$12,$13)
      RETURNING *;
    `, [
      name, shortDescription, subtitle, overview, projectType, deployment,
      liveUrl || null, year, status, isResponsive, isPublished,
      thumbnail, JSON.stringify(techStack),
    ]);
    const project = result.rows[0];

    for (let index = 0; index < features.length; index++) {
      await client.query(
        "INSERT INTO project_features (project_id,title,description,sort_order) VALUES ($1,$2,$3,$4)",
        [project.id, features[index].title, features[index].description, index],
      );
    }
    for (let index = 0; index < links.length; index++) {
      await client.query(
        "INSERT INTO project_links (project_id,label,url,sort_order) VALUES ($1,$2,$3,$4)",
        [project.id, links[index].label, links[index].url, index],
      );
    }
    if (thumbnail) {
      await client.query(
        "INSERT INTO project_images (project_id,image_path,image_type,sort_order) VALUES ($1,$2,'thumbnail',0)",
        [project.id, thumbnail],
      );
    }
    for (let index = 0; index < screenshots.length; index++) {
      await client.query(
        "INSERT INTO project_images (project_id,image_path,image_type,sort_order) VALUES ($1,$2,'screenshot',$3)",
        [project.id, screenshots[index], index],
      );
    }
    await client.query("COMMIT");
    return getProjectById(project.id);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getProjectById = async (id, includeUnpublished = false) => {
  await ensureProjectSchema();
  const result = await pool.query(
    `SELECT * FROM projects WHERE id = $1 ${includeUnpublished ? "" : "AND is_published = TRUE"}`,
    [id],
  );
  if (!result.rows[0]) return null;
  const project = result.rows[0];
  const [features, links, images] = await Promise.all([
    pool.query("SELECT title,description,sort_order FROM project_features WHERE project_id=$1 ORDER BY sort_order,id", [id]),
    pool.query("SELECT label,url,sort_order FROM project_links WHERE project_id=$1 ORDER BY sort_order,id", [id]),
    pool.query("SELECT image_path,image_type,sort_order FROM project_images WHERE project_id=$1 ORDER BY image_type DESC,sort_order,id", [id]),
  ]);
  return {
    ...project,
    title: project.name || project.title,
    name: project.name || project.title,
    description: project.short_description || project.description,
    short_description: project.short_description || project.description,
    web_link: project.live_url || project.web_link,
    techstacks: await getTechStackDetails(project.techstacks),
    features: features.rows,
    links: links.rows,
    screenshots: images.rows.filter((image) => image.image_type === "screenshot").map((image) => image.image_path),
  };
};

export const getAllProjects = async (includeUnpublished = false) => {
  await ensureProjectSchema();
  const result = await pool.query(
    `SELECT * FROM projects ${includeUnpublished ? "" : "WHERE is_published = TRUE"} ORDER BY created_at DESC`,
  );
  return Promise.all(result.rows.map((row) => getProjectById(row.id, includeUnpublished)));
}

export const updateProjectById = async (id, data) => {
  await ensureProjectSchema();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`
      UPDATE projects SET
        title=$1::text,name=$1::text,description=$2::text,short_description=$2::text,subtitle=$3,overview=$4,
        project_type=$5,deployment=$6,live_url=$7::text,web_link=$7::text,year=$8,status=$9,
        is_responsive=$10,is_published=$11,image=$12,techstacks=$13,updated_at=NOW()
      WHERE id=$14
    `, [
      data.name, data.shortDescription, data.subtitle, data.overview, data.projectType,
      data.deployment, data.liveUrl || null, data.year, data.status, data.isResponsive,
      data.isPublished, data.thumbnail, JSON.stringify(data.techStack), id,
    ]);
    await client.query("DELETE FROM project_features WHERE project_id=$1", [id]);
    await client.query("DELETE FROM project_links WHERE project_id=$1", [id]);
    await client.query("DELETE FROM project_images WHERE project_id=$1", [id]);
    for (let index = 0; index < data.features.length; index++) {
      await client.query(
        "INSERT INTO project_features (project_id,title,description,sort_order) VALUES ($1,$2,$3,$4)",
        [id, data.features[index].title, data.features[index].description, index],
      );
    }
    for (let index = 0; index < data.links.length; index++) {
      await client.query(
        "INSERT INTO project_links (project_id,label,url,sort_order) VALUES ($1,$2,$3,$4)",
        [id, data.links[index].label, data.links[index].url, index],
      );
    }
    if (data.thumbnail) {
      await client.query(
        "INSERT INTO project_images (project_id,image_path,image_type,sort_order) VALUES ($1,$2,'thumbnail',0)",
        [id, data.thumbnail],
      );
    }
    for (let index = 0; index < data.screenshots.length; index++) {
      await client.query(
        "INSERT INTO project_images (project_id,image_path,image_type,sort_order) VALUES ($1,$2,'screenshot',$3)",
        [id, data.screenshots[index], index],
      );
    }
    await client.query("COMMIT");
    return getProjectById(id, true);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const deleteProjectById = async (id) => {
  const result = await pool.query("DELETE FROM projects WHERE id=$1 RETURNING *", [id]);
  return result.rows[0] || null;
};

export const getAllMessages = async () => {
  const query = `
    SELECT *
    FROM contacts
    ORDER BY created_at DESC;
  `

  const result = await pool.query(query);
  return result.rows;
}
