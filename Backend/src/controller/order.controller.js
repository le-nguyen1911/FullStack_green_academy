const orderService = require("../services/order.service");
const { getUserPermissions } = require("../services/permission.service");
const { P } = require("../constants/permission");

const ALLOWED_STATUSES = [
    "pending",
    "confirmed",
    "shipping",
    "delivered",
    "completed",
    "cancelled",
];

const index = async (req, res) => {
    const pageValue = req.query.page;
    const limitValue = req.query.limit;

    const page = pageValue === undefined ? 1 : Number(pageValue);
    const limit = limitValue === undefined ? 10 : Number(limitValue);

    if (!Number.isInteger(page) || page < 1) {
        return res.status(400).json({ success: false, message: "page không hợp lệ" });
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
        return res.status(400).json({ success: false, message: "limit phải từ 1 đến 50" });
    }

    if (typeof orderService.listAll !== "function") {
        return res.status(500).json({
            success: false,
            message: "orderService.listAll chưa được cấu hình",
        });
    }

    const data = await orderService.listAll(page, limit);
    return res.json({ success: true, data });
};

const fail = (status, message) => {
    const err = new Error(message);
    err.status = status;
    throw err;
};

const parseId = (rawId) => {
    const id = String(rawId || "").trim();
    if (!id) {
        const err = new Error("ID không hợp lệ");
        err.status = 400;
        throw err;
    }
    return id;
};

const orderBody = (body = {}) => {
    if (!body || typeof body !== "object") {
        fail(400, "Dữ liệu đơn hàng không hợp lệ");
    }
    if (!Array.isArray(body.cart_item_ids) || body.cart_item_ids.length === 0) {
        fail(400, "Vui lòng chọn ít nhất một sản phẩm trong giỏ hàng");
    }
    return body;
};

const statusBody = (body = {}) => {
    if (!body || typeof body !== "object") {
        fail(400, "Dữ liệu trạng thái không hợp lệ");
    }
    const rawStatus = body.status ?? body.order_status;
    const normalizedStatus = String(rawStatus || "").trim().toLowerCase();

    if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
        fail(400, `Trạng thái không hợp lệ: ${rawStatus || ""}`);
    }

    return {
        ...body,
        status: normalizedStatus,
        order_status: normalizedStatus,
    };
};

const create = async (req, res) => {
    const data = await orderService.create(req.user.id, orderBody(req.body));
    res.status(201).json({ success: true, data });
};

const mine = async (req, res) => {
    const query = req.query;
    if (Object.keys(query).some((key) => !["page", "limit"].includes(key))) {
        fail(400, "Query không được hỗ trợ");
    }
    const positive = (value, fallback, max) => {
        if (value === undefined) return fallback;
        if (
            typeof value !== "string" ||
            !/^[1-9]\d*$/.test(value) ||
            Number(value) > max
        ) {
            fail(400, "page hoặc limit không hợp lệ");
        }
        return Number(value);
    };
    const page = positive(query.page, 1, 1000000);
    const limit = positive(query.limit, 10, 50);
    res.json({
        success: true,
        data: await orderService.list(req.user.id, page, limit),
    });
};

const isStaff = (user) => {
    const role = String(user?.role || user?.role_name || "").toLowerCase();
    return ["super_admin", "admin", "manager", "staff_sale", "staff"].includes(role);
};

const detail = async (req, res) => {
    const data = await orderService.detail(
        req.user.id,
        parseId(req.params.id),
        { isAdminOrManager: isStaff(req.user) }
    );
    res.json({ success: true, data });
};

const updateStatus = async (req, res, next) => {
    try {
        const orderId = parseId(req.params.id);
        const payload = statusBody(req.body);
        const userId = req.user?.id || req.userId;
        const staff = isStaff(req.user);

        if (staff) {
            const owned = await getUserPermissions(userId, req.user?.role);
            if (!owned.has(P.ORDER_UPDATE_STATUS)) {
                return res.status(403).json({
                    success: false,
                    message: "Bạn không có quyền cập nhật trạng thái đơn hàng",
                });
            }
        } else if (payload.status !== "cancelled") {
            return res.status(403).json({
                success: false,
                message: "Bạn chỉ có thể hủy đơn hàng của mình",
            });
        }

        const data = await orderService.updateStatus(
            userId,
            orderId,
            payload,
            { isAdminOrManager: staff }
        );
        res.json({ success: true, data });
    } catch (err) {
        if (err.status) {
            return res.status(err.status).json({
                success: false,
                message: err.message,
            });
        }
        next(err);
    }
};

module.exports = { create, mine, detail, updateStatus, index };