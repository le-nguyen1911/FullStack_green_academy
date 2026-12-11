const router = require("express").Router();
const { authenticate } = require("../middleware/auth.middleware");
const controller = require("../controller/payment.controller");

const asyncRoute = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.post("/vnpay/create", authenticate, asyncRoute(controller.createVnpayUrl));
router.get("/vnpay-return", asyncRoute(controller.vnpayReturn));
router.get("/vnpay-ipn", asyncRoute(controller.vnpayIpn));

module.exports = router;
