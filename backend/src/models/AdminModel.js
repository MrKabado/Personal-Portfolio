import { pool } from "../config/db.js";

const defaultTechStacks = [
  "Next.js",
  "Express",
  "TailwindCSS",
  "ShadCN",
  "MongoDB",
  "Neon",
  "React.js",
  "HTML",
  "CSS",
  "Javascript",
  "Typescript",
];

const ensureTechStacksTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tech_stacks (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL
    );
  `);
  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS tech_stacks_name_lower_unique
    ON tech_stacks (LOWER(name));
  `);
  await pool.query(
    `INSERT INTO tech_stacks (name)
     SELECT UNNEST($1::TEXT[])
     ON CONFLICT DO NOTHING;`,
    [defaultTechStacks],
  );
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
    "SELECT name FROM tech_stacks ORDER BY LOWER(name), name;",
  );
  return result.rows.map((row) => row.name);
};

export const addTechStack = async (name) => {
  await ensureTechStacksTable();
  await pool.query(
    `INSERT INTO tech_stacks (name)
     VALUES ($1)
     ON CONFLICT DO NOTHING;`,
    [name],
  );
  const result = await pool.query(
    "SELECT name FROM tech_stacks WHERE LOWER(name) = LOWER($1) LIMIT 1;",
    [name],
  );
  return result.rows[0].name;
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
    techstacks: parseJsonArray(project.techstacks),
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
