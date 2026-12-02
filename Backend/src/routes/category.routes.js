const router = require("express").Router();
const { authenticate, authorize } = require("../middleware/auth.middleware");
const { P } = require("../constants/permission");
const controller = require("../controller/category.controller");

const asyncRoute = (fn, name = "handler") => (req, res, next) => {
    if (typeof fn !== "function") {
        return next(new Error(`Route handler "${name}" không phải là function`));
    }
    return Promise.resolve(fn(req, res, next)).catch(next);
};

router.get("/", asyncRoute(controller.index, "index"));
router.get("/:id", asyncRoute(controller.show, "show"));

router.post("/", authenticate, authorize(P.CATEGORY_MANAGE), asyncRoute(controller.create, "create"));
router.put("/:id", authenticate, authorize(P.CATEGORY_MANAGE), asyncRoute(controller.update, "update"));
router.patch("/:id", authenticate, authorize(P.CATEGORY_MANAGE), asyncRoute(controller.update, "update"));
router.delete("/:id", authenticate, authorize(P.CATEGORY_MANAGE), asyncRoute(controller.destroy, "destroy"));

module.exports = router;