const { randomUUID } = require("crypto");
const pool = require("../config/database");

let hasCreatedAtCache = null;

const hasCreatedAtColumn = async () => {
  if (typeof hasCreatedAtCache === "boolean") return hasCreatedAtCache;
  try {
    const [cols] = await pool.execute("SHOW COLUMNS FROM categories LIKE 'created_at'");
    hasCreatedAtCache = Array.isArray(cols) && cols.length > 0;
  } catch (_) {
    hasCreatedAtCache = false;
  }
  return hasCreatedAtCache;
};

const getSortSql = async (sortKey) => {
  const key = String(sortKey || "newest").trim().toLowerCase();
  const hasCreatedAt = await hasCreatedAtColumn();

  if (key === "name_asc") return "name ASC, id ASC";
  if (key === "name_desc") return "name DESC, id DESC";
  if (key === "oldest") {
    return hasCreatedAt ? "created_at ASC, id ASC" : "id ASC";
  }
  return hasCreatedAt ? "created_at DESC, id DESC" : "id DESC";
};

const normalizeStatusFilter = (status) => {
  const st = String(status || "").trim().toLowerCase();
  if (!st || st === "all") return null;
  if (["active", "1", "true"].includes(st)) return "active_group";
  if (["inactive", "0", "false", "hidden"].includes(st)) return "inactive_group";
  return st;
};

const buildWhereClause = ({ q = "", status = "" }) => {
  const conditions = [];
  const params = [];

  const kw = String(q || "").trim();
  if (kw) {
    const like = `%${kw.replace(/[\\%_]/g, "\\$&")}%`;
    conditions.push("(CAST(id AS CHAR) LIKE ? OR name LIKE ? OR slug LIKE ? OR description LIKE ?)");
    params.push(like, like, like, like);
  }

  const statusGroup = normalizeStatusFilter(status);
  if (statusGroup === "active_group") {
    conditions.push("LOWER(CAST(status AS CHAR)) IN ('active', '1', 'true')");
  } else if (statusGroup === "inactive_group") {
    conditions.push("LOWER(CAST(status AS CHAR)) IN ('inactive', '0', 'false', 'hidden')");
  } else if (statusGroup) {
    conditions.push("LOWER(CAST(status AS CHAR)) = ?");
    params.push(statusGroup);
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  return { whereSql, params };
};

const listAll = async (page = 1, limit = 10, filters = {}) => {
  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50);
  const safePage = Math.max(parseInt(page, 10) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const orderBySql = await getSortSql(filters?.sort);
  const { whereSql, params } = buildWhereClause(filters);

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM categories ${whereSql}`,
    params
  );
  const total = Number(countRows?.[0]?.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));

  const [rows] = await pool.execute(
    `SELECT * FROM categories ${whereSql} ORDER BY ${orderBySql} LIMIT ${safeLimit} OFFSET ${offset}`,
    params
  );

  return {
    items: rows,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      total_pages: totalPages,
      has_next: safePage < totalPages,
    },
  };
};

const list = async (page = 1, limit = 50, filters = {}) => {
  const result = await listAll(page, limit, filters);
  return result.items;
};

const findById = async (id) => {
  const [rows] = await pool.execute(`SELECT * FROM categories WHERE id = ?`, [id]);
  return rows[0] || null;
};

const create = async (data) => {
  const id = randomUUID();
  const statusVal =
    data.status === 0 || data.status === "0" || String(data.status || "").toLowerCase() === "inactive"
      ? 0
      : 1;

  await pool.execute(
    `INSERT INTO categories (id, name, slug, description, image_url, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      id,
      data.name,
      data.slug || null,
      data.description || null,
      data.image_url || null,
      statusVal,
    ]
  );
  return findById(id);
};

const update = async (id, data) => {
  const statusVal =
    data.status === 0 || data.status === "0" || String(data.status || "").toLowerCase() === "inactive"
      ? 0
      : 1;

  const [result] = await pool.execute(
    `UPDATE categories
     SET name = ?, slug = ?, description = ?, image_url = ?, status = ?
     WHERE id = ?`,
    [
      data.name,
      data.slug || null,
      data.description || null,
      data.image_url || null,
      statusVal,
      id,
    ]
  );
  if (!result || Number(result.affectedRows) === 0) return null;
  return findById(id);
};

const remove = async (id) => {
  const [result] = await pool.execute(`DELETE FROM categories WHERE id = ?`, [id]);
  return Boolean(result && Number(result.affectedRows) > 0);
};

module.exports = { list, listAll, findById, create, update, remove };