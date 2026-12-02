require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const refreshTokenModel = require("./src/models/refreshToken.model");
const passwordResetModel = require("./src/models/passwordReset.model");
const orderRoutes = require("./src/routes/order.routes");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://full-stack-green-academy.vercel.app",
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(helmet());
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", require("./src/routes/auth.routes"));
app.use("/api/admin", require("./src/routes/admin.routes"));
app.use("/api/manager", require("./src/routes/manager.routes"));
app.use("/api", require("./src/routes/public.routes"));
app.use("/api/cart", require("./src/routes/cart.routes"));
app.use("/api/orders", orderRoutes);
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
