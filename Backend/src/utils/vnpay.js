const crypto = require("crypto");
const AppError = require("./AppError");

const formatVnpDate = (date) => {
  // VNPay bắt buộc múi giờ GMT+7 (Asia/Ho_Chi_Minh) định dạng yyyyMMddHHmmss
  const vnDate = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return (
    vnDate.getUTCFullYear() +
    pad(vnDate.getUTCMonth() + 1) +
    pad(vnDate.getUTCDate()) +
    pad(vnDate.getUTCHours()) +
    pad(vnDate.getUTCMinutes()) +
    pad(vnDate.getUTCSeconds())
  );
};

const encodeVnpValue = (val) =>
  encodeURIComponent(String(val)).replace(/%20/g, "+");

const sortAndBuildQuery = (params) => {
  const keys = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== "")
    .sort();
  return keys.map((k) => `${k}=${encodeVnpValue(params[k])}`).join("&");
};

const signHmacSha512 = (secret, data) =>
  crypto.createHmac("sha512", secret).update(Buffer.from(data, "utf-8")).digest("hex");

const normalizeIp = (rawIp) => {
  const first = String(rawIp || "").split(",")[0].trim();
  if (!first || first === "::1" || first === "::ffff:127.0.0.1") {
    return "127.0.0.1";
  }
  return first.replace(/^::ffff:/, "");
};

const getVnpayEndpoint = () => {
  const host = String(process.env.VNPAY_HOST || "").trim().replace(/\/+$/, "");
  if (!host) {
    throw new AppError(500, "Thiếu cấu hình VNPAY_HOST");
  }
  if (host.includes("vpcpay.html")) return host;
  return `${host}/paymentv2/vpcpay.html`;
};

const getVnpayConfig = () => {
  const tmnCode = String(process.env.VNPAY_TMN_CODE || "").trim();
  const hashSecret = String(process.env.VNPAY_HASH_SECRET || "").trim();
  const returnUrl = String(process.env.VNPAY_RETURN_URL || "").trim();
  const paymentUrl = getVnpayEndpoint();

  if (!tmnCode || !hashSecret || !returnUrl) {
    throw new AppError(500, "Thiếu cấu hình VNPay Sandbox trong biến môi trường");
  }

  return { tmnCode, hashSecret, returnUrl, paymentUrl };
};

const buildPaymentUrl = ({
  orderId,
  amountVnd,
  orderInfo,
  ipAddr,
  locale = "vn",
  returnUrlOverride,
}) => {
  const { tmnCode, hashSecret, returnUrl, paymentUrl } = getVnpayConfig();
  const amount = Math.round(Number(amountVnd) * 100);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new AppError(400, "Số tiền thanh toán không hợp lệ");
  }

  const now = new Date();
  const expire = new Date(now.getTime() + 15 * 60 * 1000);

  const vnpParams = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: tmnCode,
    vnp_Locale: locale === "en" ? "en" : "vn",
    vnp_CurrCode: "VND",
    vnp_TxnRef: String(orderId),
    vnp_OrderInfo: String(orderInfo || `Thanh toan don hang ${orderId}`),
    vnp_OrderType: "other",
    vnp_Amount: amount,
    vnp_ReturnUrl: returnUrlOverride || returnUrl,
    vnp_IpAddr: normalizeIp(ipAddr),
    vnp_CreateDate: formatVnpDate(now),
    vnp_ExpireDate: formatVnpDate(expire),
  };

  const signData = sortAndBuildQuery(vnpParams);
  const secureHash = signHmacSha512(hashSecret, signData);

  return `${paymentUrl}?${signData}&vnp_SecureHash=${secureHash}`;
};

const verifyReturnSignature = (query = {}) => {
  const { hashSecret } = getVnpayConfig();
  const receivedHash = String(query.vnp_SecureHash || "").trim().toLowerCase();
  if (!receivedHash) return false;

  const cleanParams = {};
  for (const [k, v] of Object.entries(query)) {
    if (k === "vnp_SecureHash" || k === "vnp_SecureHashType") continue;
    if (k.startsWith("vnp_")) {
      cleanParams[k] = v;
    }
  }

  const signData = sortAndBuildQuery(cleanParams);
  const expectedHash = signHmacSha512(hashSecret, signData).toLowerCase();

  if (receivedHash.length !== expectedHash.length) return false;
  return crypto.timingSafeEqual(
    Buffer.from(receivedHash, "utf-8"),
    Buffer.from(expectedHash, "utf-8"),
  );
};

module.exports = {
  buildPaymentUrl,
  verifyReturnSignature,
};
