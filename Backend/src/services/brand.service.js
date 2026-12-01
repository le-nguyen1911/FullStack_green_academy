const brandModel = require("../models/brand.model");

const fail = (status, message) => {
    const err = new Error(message);
    err.status = status;
    throw err;
};

const slugify = (str = "") =>
    String(str)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

const normalizeStatus = (raw) => {
    if (raw === undefined || raw === null || raw === "") return "active";
    if (typeof raw === "boolean") return raw ? "active" : "inactive";
    const st = String(raw).trim().toLowerCase();
    if (["active", "1", "true", "enabled"].includes(st)) return "active";
    if (["inactive", "0", "false", "disabled", "hidden"].includes(st)) return "inactive";
    fail(400, `Trạng thái thương hiệu không hợp lệ: ${raw}`);
};

const sanitizeBody = (body = {}) => {
    if (!body || typeof body !== "object") {
        fail(400, "Dữ liệu thương hiệu không hợp lệ");
    }
    const name = String(body.name ?? body.brand_name ?? "").trim();
    if (!name) {
        fail(400, "Tên thương hiệu không được để trống");
    }
    const rawSlug = String(body.slug || "").trim();
    return {
        name,
        slug: rawSlug || slugify(name),
        description: body.description != null ? String(body.description).trim() || null : null,
        logo_url:
            body.logo_url != null || body.logo != null
                ? String(body.logo_url ?? body.logo).trim() || null
                : null,
        status: normalizeStatus(body.status),
    };
};

const listAll = (page, limit, filters) => brandModel.listAll(page, limit, filters);

const detail = async (id) => {
    const item = await brandModel.findById(id);
    if (!item) fail(404, "Không tìm thấy thương hiệu");
    return item;
};

const create = (body) => brandModel.create(sanitizeBody(body));

const update = async (id, body) => {
    const existing = await brandModel.findById(id);
    if (!existing) fail(404, "Không tìm thấy thương hiệu");
    return brandModel.update(id, sanitizeBody({ ...existing, ...body }));
};

const remove = async (id) => {
    const ok = await brandModel.remove(id);
    if (!ok) fail(404, "Không tìm thấy thương hiệu để xóa");
    return { deleted: true, id };
};

module.exports = { listAll, detail, create, update, remove };