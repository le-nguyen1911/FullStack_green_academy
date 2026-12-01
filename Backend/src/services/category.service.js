const categoryModel = require("../models/category.model");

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
    fail(400, `Trạng thái danh mục không hợp lệ: ${raw}`);
};

const sanitizeBody = (body = {}) => {
    if (!body || typeof body !== "object") {
        fail(400, "Dữ liệu danh mục không hợp lệ");
    }
    const name = String(body.name ?? body.category_name ?? "").trim();
    if (!name) {
        fail(400, "Tên danh mục không được để trống");
    }
    const rawSlug = String(body.slug || "").trim();
    return {
        name,
        slug: rawSlug || slugify(name),
        description: body.description != null ? String(body.description).trim() || null : null,
        image_url:
            body.image_url != null || body.image != null
                ? String(body.image_url ?? body.image).trim() || null
                : null,
        status: normalizeStatus(body.status),
    };
};

const listAll = (page, limit, filters) => categoryModel.listAll(page, limit, filters);

const detail = async (id) => {
    const item = await categoryModel.findById(id);
    if (!item) fail(404, "Không tìm thấy danh mục");
    return item;
};

const create = (body) => categoryModel.create(sanitizeBody(body));

const update = async (id, body) => {
    const existing = await categoryModel.findById(id);
    if (!existing) fail(404, "Không tìm thấy danh mục");
    return categoryModel.update(id, sanitizeBody({ ...existing, ...body }));
};

const remove = async (id) => {
    const ok = await categoryModel.remove(id);
    if (!ok) fail(404, "Không tìm thấy danh mục để xóa");
    return { deleted: true, id };
};

module.exports = { listAll, detail, create, update, remove };