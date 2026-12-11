const paymentService = require("../services/payment.service");

const getClientUrl = () =>
  String(process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")[0]
    .trim()
    .replace(/\/+$/, "");

exports.createVnpayUrl = async (req, res) => {
  const orderId = String(req.body?.order_id || "").trim();
  const locale = req.body?.locale === "en" ? "en" : "vn";
  const ipAddr =
    req.headers["x-forwarded-for"] ||
    req.socket?.remoteAddress ||
    req.ip ||
    "127.0.0.1";

  const data = await paymentService.createVnpayPayment({
    userId: req.user.id,
    orderId,
    ipAddr,
    locale,
  });

  res.json({ success: true, data });
};

exports.vnpayReturn = async (req, res) => {
  const result = await paymentService.processVnpayCallback(req.query);
  const clientUrl = getClientUrl();
  const qs = new URLSearchParams({
    status: result.ok ? "success" : "failed",
    orderId: result.orderId || "",
    code: result.responseCode || "99",
  });
  res.redirect(`${clientUrl}/payment/vnpay-return?${qs.toString()}`);
};

exports.vnpayIpn = async (req, res) => {
  const result = await paymentService.processVnpayCallback(req.query);
  res.json({ RspCode: result.rspCode, Message: result.message });
};
