const router = require("express").Router();
const { authenticate } = require("../middleware/auth.middleware");
const controller = require("../controller/category.controller");

const asyncRoute = (fn, name = "handler") => (req, res, next) => {
    if (typeof fn !== "function") {
        return next(new Error(`Route handler "${name}" không phải là function`));
    }
    return Promise.resolve(fn(req, res, next)).catch(next);
};

router.get("/", asyncRoute(controller.index, "index"));
router.get("/:id", asyncRoute(controller.show, "show"));

router.post("/", authenticate, asyncRoute(controller.create, "create"));
router.put("/:id", authenticate, asyncRoute(controller.update, "update"));
router.patch("/:id", authenticate, asyncRoute(controller.update, "update"));
router.delete("/:id", authenticate, asyncRoute(controller.destroy, "destroy"));

module.exports = router;