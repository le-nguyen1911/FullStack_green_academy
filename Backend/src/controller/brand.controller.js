const brandService = require("../services/brand.service");

const parseId = (rawId) => {
    const id = String(rawId || "").trim();
    if (!id) {
        const err = new Error("ID thương hiệu không hợp lệ");
        err.status = 400;
        throw err;
    }
    return id;
};

const index = async (req, res, next) => {
    try {
        const page = req.query.page === undefined ? 1 : Number(req.query.page);
        const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

        if (!Number.isInteger(page) || page < 1) {
            return res.status(400).json({ success: false, message: "page không hợp lệ" });
        }
        if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
            return res.status(400).json({ success: false, message: "limit phải từ 1 đến 50" });
        }

        const filters = {
            q: req.query.q || "",
            status: req.query.status || "",
            range: req.query.range || "",
            days: req.query.days,
            sort: req.query.sort || "newest",
        };

        const data = await brandService.listAll(page, limit, filters);
        return res.json({ success: true, data });
    } catch (err) {
        if (err.status) {
            return res.status(err.status).json({ success: false, message: err.message });
        }
        next(err);
    }
};

const show = async (req, res, next) => {
    try {
        const data = await brandService.detail(parseId(req.params.id));
        return res.json({ success: true, data });
    } catch (err) {
        if (err.status) {
            return res.status(err.status).json({ success: false, message: err.message });
        }
        next(err);
    }
};

const create = async (req, res, next) => {
    try {
        const data = await brandService.create(req.body);
        return res.status(201).json({ success: true, data });
    } catch (err) {
        if (err.status) {
            return res.status(err.status).json({ success: false, message: err.message });
        }
        next(err);
    }
};

const update = async (req, res, next) => {
    try {
        const data = await brandService.update(parseId(req.params.id), req.body);
        return res.json({ success: true, data });
    } catch (err) {
        if (err.status) {
            return res.status(err.status).json({ success: false, message: err.message });
        }
        next(err);
    }
};

const destroy = async (req, res, next) => {
    try {
        const data = await brandService.remove(parseId(req.params.id));
        return res.json({ success: true, data });
    } catch (err) {
        if (err.status) {
            return res.status(err.status).json({ success: false, message: err.message });
        }
        next(err);
    }
};



module.exports = { index, show, create, update, destroy };