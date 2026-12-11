require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const refreshTokenModel = require("./src/models/refreshToken.model");
const passwordResetModel = require("./src/models/passwordReset.model");
const orderRoutes = require("./src/routes/order.routes");

const app = express();

// Vercel chạy sau proxy
app.set("trust proxy", 1);

const allowedOrigins = [
  "http://localhost:5173",
  "https://full-stack-green-academy.vercel.app",
  // preview deployments của Vercel (xóa dòng này nếu không cần)
  /^https:\/\/full-stack-green-academy-.*\.vercel\.app$/,
];

const corsOptions = {
  origin: (origin, callback) => {
    // Cho phép request không có origin (Postman, server-to-server)
    if (!origin) return callback(null, true);

    const ok = allowedOrigins.some((o) =>
      o instanceof RegExp ? o.test(origin) : o === origin,
    );

    // Trả false thay vì throw Error để không bị 500 mất header CORS
    return callback(null, ok);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
};

// CORS phải đặt TRƯỚC mọi middleware khác.
// cors() tự trả lời preflight OPTIONS nên không cần app.options("*").
app.use(cors(corsOptions));
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", require("./src/routes/auth.routes"));
app.use("/api/admin", require("./src/routes/admin.routes"));
app.use("/api/manager", require("./src/routes/manager.routes"));
app.use("/api", require("./src/routes/public.routes"));
app.use("/api/cart", require("./src/routes/cart.routes"));
app.use("/api/orders", orderRoutes);
app.use("/api/payment", require("./src/routes/payment.routes"));
app.use("/api/brands", require("./src/routes/brand.routes"));
app.use("/api/categories", require("./src/routes/category.routes"));

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

app.use(require("./src/middleware/errorHandler"));

if (process.env.NODE_ENV !== "production") {
  setInterval(
    () => {
      refreshTokenModel.deleteExpired().catch(console.error);
      passwordResetModel.deleteExpired().catch(console.error);
    },
    60 * 60 * 1000,
  ).unref();
}

module.exports = app;

if (require.main === module) {
  const PORT = process.env.PORT || 3000;

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}
