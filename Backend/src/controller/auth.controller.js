const service = require("../services/auth.service");

const REFRESH_COOKIE = "refreshToken";
const COOKIE_PATH = "/api/auth";

const baseCookie = (req) => {
  const isHttps =
    req?.secure || req?.headers?.["x-forwarded-proto"] === "https";
  const isProd =
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL === "1" ||
    isHttps;

  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: COOKIE_PATH,
  };
};

const setRefreshCookie = (req, res, token) =>
  res.cookie(REFRESH_COOKIE, token, {
    ...baseCookie(req),
    maxAge: Number(process.env.REFRESH_EXPIRES_DAYS) * 24 * 60 * 60 * 1000,
  });

const clearRefreshCookie = (req, res) =>
  res.clearCookie(REFRESH_COOKIE, baseCookie(req));

exports.register = async (req, res) => {
  await service.register(req.body);
  res.status(201).json({ message: "Đăng ký thành công" });
};

exports.login = async (req, res) => {
  const { refreshToken, ...result } = await service.login(req.body);
  setRefreshCookie(req, res, refreshToken);
  res.json(result);
};

exports.refresh = async (req, res) => {
  try {
    const { accessToken, refreshToken } = await service.refresh(
      req.cookies?.[REFRESH_COOKIE],
    );
    setRefreshCookie(req, res, refreshToken);
    res.json({ accessToken });
  } catch (err) {
    clearRefreshCookie(req, res);
    throw err;
  }
};

exports.logout = async (req, res) => {
  await service.logout(req.cookies?.[REFRESH_COOKIE]);
  clearRefreshCookie(req, res);
  res.json({ message: "Đã đăng xuất" });
};

exports.me = async (req, res) =>
  res.json({ user: await service.getMe(req.user.id) });

exports.updateProfile = async (req, res) =>
  res.json({ user: await service.updateProfile(req.user.id, req.body) });

exports.changePassword = async (req, res) => {
  await service.changePassword(req.user.id, req.body);
  clearRefreshCookie(req, res);
  res.json({ message: "Đổi mật khẩu thành công. Vui lòng đăng nhập lại" });
};

exports.forgotPassword = async (req, res) => {
  await service.forgotPassword(req.body.email);
  res.json({ message: "Nếu email tồn tại, mã OTP sẽ được gửi đến hộp thư" });
};

exports.resetPassword = async (req, res) => {
  await service.resetPassword(req.body);
  res.json({ message: "Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại" });
};
exports.verifyResetOTP = async (req, res) => {
  await service.verify_otp(req.body);

  res.json({
    message: "Xác thực OTP thành công",
  });
};