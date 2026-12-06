const { randomUUID } = require("crypto");
const pool = require("../config/database");

const RANGE_TO_DAYS = {
  today: 1,
  "3d": 3,
  "7d": 7,
  "30d": 30,
};

const normalizeStatusFilter = (status) => {
  const st = String(status || "").trim().toLowerCase();
  if (!st || st === "all") return null;
  if (["active", "1", "true"].includes(st)) return "active_group";
  if (["inactive", "0", "false", "hidden"].includes(st)) return "inactive_group";
  return st;
};

const toStatusInt = (status) => {
  if (status === 0 || status === "0" || status === false) return 0;
  const s = String(status || "").trim().toLowerCase();
  if (["inactive", "0", "false", "hidden"].includes(s)) return 0;
  return 1;
};

const getSortSql = (sortKey) => {
  const key = String(sortKey || "newest").trim().toLowerCase();
  if (key === "name_asc") return "name ASC, id ASC";
  if (key === "name_desc") return "name DESC, id DESC";
  if (key === "oldest") return "created_at ASC, id ASC";
  return "created_at DESC, id DESC";
};

const buildWhereClause = ({ q = "", status = "", range = "", days = null }) => {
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
    conditions.push("status = 1");
  } else if (statusGroup === "inactive_group") {
    conditions.push("status = 0");
  } else if (statusGroup) {
    conditions.push("CAST(status AS CHAR) = ?");
    params.push(statusGroup);
  }

  const normalizedRange = String(range || "").trim().toLowerCase();
  const effectiveDays =
    Number.isInteger(Number(days)) && Number(days) > 0
      ? Number(days)
      : RANGE_TO_DAYS[normalizedRange] || null;

  if (normalizedRange === "today" || effectiveDays === 1) {
    conditions.push("created_at >= CURDATE() AND created_at < DATE_ADD(CURDATE(), INTERVAL 1 DAY)");
  } else if (effectiveDays && effectiveDays > 1) {
    conditions.push("created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)");
    params.push(effectiveDays - 1);
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  return { whereSql, params };
};

const listAll = async (page = 1, limit = 10, filters = {}) => {
  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50);
  const safePage = Math.max(parseInt(page, 10) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const orderBySql = getSortSql(filters?.sort);
  const { whereSql, params } = buildWhereClause(filters);

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM brands ${whereSql}`,
    params
  );
  const total = Number(countRows?.[0]?.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));

  const [rows] = await pool.query(
    `SELECT id, name, description, logo_url, created_at, status FROM brands ${whereSql} ORDER BY ${orderBySql} LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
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
  const [rows] = await pool.execute(
    `SELECT id, name, description, logo_url, created_at, status FROM brands WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
};

const create = async (data) => {
  const id = randomUUID();
  const statusVal = toStatusInt(data.status);

  await pool.execute(
    `INSERT INTO brands (id, name, description, logo_url, status)
     VALUES (?, ?, ?, ?, ?)`,
    [id, data.name, data.description || null, data.logo_url || null, statusVal]
  );
  return findById(id);
};

const update = async (id, data) => {
  const statusVal = toStatusInt(data.status);

  const [result] = await pool.execute(
    `UPDATE brands
     SET name = ?, description = ?, logo_url = ?, status = ?
     WHERE id = ?`,
    [data.name, data.description || null, data.logo_url || null, statusVal, id]
  );
  if (!result || Number(result.affectedRows) === 0) return null;
  return findById(id);
};

const remove = async (id) => {
  const [result] = await pool.execute(`DELETE FROM brands WHERE id = ?`, [id]);
  return Boolean(result && Number(result.affectedRows) > 0);
};

module.exports = { list, listAll, findById, create, update, remove };