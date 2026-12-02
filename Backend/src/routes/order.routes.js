const router = require("express").Router();
const { authenticate, authorize } = require("../middleware/auth.middleware");
const { P } = require("../constants/permission");
const controller = require("../controller/order.controller");

const asyncRoute = (fn, name = "handler") => (req, res, next) => {
    if (typeof fn !== "function") {
        return next(new Error(`Route handler "${name}" không phải là function`));
    }
    return Promise.resolve(fn(req, res, next)).catch(next);
};

router.use(authenticate);
router.get("/", authorize(P.ORDER_READ), asyncRoute(controller.index, "index"));
router.post("/", asyncRoute(controller.create, "create"));
router.get("/my-orders", asyncRoute(controller.mine, "mine"));
router.get("/:id", asyncRoute(controller.detail, "detail"));
router.patch("/:id/status", asyncRoute(controller.updateStatus, "updateStatus"));
router.patch("/:id", asyncRoute(controller.updateStatus, "updateStatus"));

module.exports = router;