import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./hooks/useAuth.js";

import { PrimeReactProvider } from "@primereact/core";
import Aura from "@primeuix/themes/aura";
import "primeicons/primeicons.css";

import LayoutMain from "./layouts/main/LayoutMain.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Homepage from "./pages/homepage/Homepage.jsx";
import News from "./pages/News.jsx";
import Contact from "./pages/Contact.jsx";

const AccountLayout = lazy(
  () => import("./layouts/accountlayout/AccountLayout.jsx"),
);
const ManagerLayout = lazy(() => import("./layouts/manager/ManagerLayout.jsx"));

const Login = lazy(() => import("./pages/Login.jsx"));
const Forbidden = lazy(() => import("./pages/Forbidden.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("./pages/ResetPassword.jsx"));

const Profile = lazy(() => import("./pages/Account/Profile.jsx"));
const InformationPesonal = lazy(
  () => import("./pages/Account/InformationPesonal.jsx"),
);
const Order = lazy(() => import("./pages/Account/Order.jsx"));
const ChangePassword = lazy(() => import("./pages/Account/ChangePassword.jsx"));

const Introduce = lazy(() => import("./pages/Introduce/introduce.jsx"));
const ProductList = lazy(() => import("./pages/ProductList.jsx"));
const ProductDetail = lazy(() => import("./pages/ProductDetail.jsx"));
const Cart = lazy(() => import("./pages/Cart.jsx"));
const Checkout = lazy(() => import("./pages/Checkout.jsx"));
const VnpayReturn = lazy(() => import("./pages/VnpayReturn.jsx"));

const Dashboard = lazy(() => import("./pages/manager/Dashboard.jsx"));
const ManagerRole = lazy(() => import("./pages/manager/ManagerRole.jsx"));
const ManagerProduct = lazy(() => import("./pages/manager/ManagerProduct.jsx"));
const ProductForm = lazy(() => import("./pages/manager/ProductForm.jsx"));
const ManagerUser = lazy(() => import("./pages/manager/ManagerUser.jsx"));
const ManagerOrders = lazy(() => import("./pages/manager/ManagerOrders.jsx"));
const ManagerBrands = lazy(() => import("./pages/manager/ManagerBrands.jsx"));
const ManagerCategories = lazy(
  () => import("./pages/manager/ManagerCategories.jsx"),
);
const ManageReviews = lazy(() => import("./pages/manager/ManageReviews.jsx"));

const primereact = {
  license: import.meta.env.VITE_PRIMEUI_LICENSE,
  theme: {
    preset: Aura,
    options: {
      darkModeSelector: false,
    },
  },
};

const PageLoader = () => (
  <div className="p-10 text-center text-stone-500">Đang tải...</div>
);

const MANAGER_PERMISSIONS = [
  "dashboard:view",
  "role:manage",
  "permission:manage",
  "user:read",
  "user:manage",
  "order:read",
  "order:update_status",
  "product:read",
  "product:create",
  "product:update",
  "product:delete",
  "product:stock",
  "category:manage",
  "brand:manage",
  "review:manage",
];

const ManagerIndex = () => {
  const { user, hasPermission } = useAuth();
  if (user?.role === "SUPER_ADMIN" || hasPermission("dashboard:view")) {
    return <Dashboard />;
  }

  const fallbacks = [
    { path: "/manager/roles", perm: ["role:manage", "permission:manage"], roles: ["SUPER_ADMIN"] },
    { path: "/manager/users", perm: ["user:read", "user:manage"] },
    { path: "/manager/orders", perm: ["order:read", "order:update_status"] },
    { path: "/manager/products", perm: ["product:read", "product:create", "product:update", "product:delete", "product:stock"] },
    { path: "/manager/categories", perm: ["category:manage"] },
    { path: "/manager/brands", perm: ["brand:manage"] },
    { path: "/manager/reviews", perm: ["review:manage"] },
  ];

  const target = fallbacks.find((item) => {
    if (item.roles && !item.roles.includes(user?.role)) return false;
    return hasPermission(...item.perm);
  });

  return <Navigate to={target ? target.path : "/403"} replace />;
};

const App = () => {
  return (
    <PrimeReactProvider {...primereact}>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Main layout */}
          <Route element={<LayoutMain />}>
            <Route path="/" element={<Homepage />} />
            <Route path="/introduce" element={<Introduce />} />
            <Route path="/news" element={<News />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/products" element={<ProductList />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/payment/vnpay-return" element={<VnpayReturn />} />

            {/* Protected  */}
            <Route element={<ProtectedRoute />}>
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />

              <Route path="/account" element={<AccountLayout />}>
                <Route index element={<Profile />} />
                <Route path="orders" element={<Order />} />
                <Route path="profile" element={<InformationPesonal />} />
                <Route path="change-password" element={<ChangePassword />} />
              </Route>
            </Route>
          </Route>

          {/* Account*/}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/403" element={<Forbidden />} />

          {/* Manager routes  */}
          <Route element={<ProtectedRoute anyPermission={MANAGER_PERMISSIONS} />}>
            <Route path="/manager" element={<ManagerLayout />}>
              <Route index element={<ManagerIndex />} />
              <Route
                element={
                  <ProtectedRoute
                    allowedRoles={["SUPER_ADMIN"]}
                    anyPermission={["role:manage", "permission:manage"]}
                  />
                }
              >
                <Route path="roles" element={<ManagerRole />} />
              </Route>
              <Route
                element={
                  <ProtectedRoute anyPermission={["user:read", "user:manage"]} />
                }
              >
                <Route path="users" element={<ManagerUser />} />
              </Route>
              <Route
                element={
                  <ProtectedRoute
                    anyPermission={["order:read", "order:update_status"]}
                  />
                }
              >
                <Route path="orders" element={<ManagerOrders />} />
              </Route>
              <Route
                element={
                  <ProtectedRoute
                    anyPermission={[
                      "product:read",
                      "product:create",
                      "product:update",
                      "product:delete",
                      "product:stock",
                    ]}
                  />
                }
              >
                <Route path="products" element={<ManagerProduct />} />
                <Route path="products/new" element={<ProductForm />} />
                <Route path="products/:id" element={<ProductForm />} />
              </Route>
              <Route
                element={
                  <ProtectedRoute anyPermission={["category:manage"]} />
                }
              >
                <Route path="categories" element={<ManagerCategories />} />
              </Route>
              <Route
                element={<ProtectedRoute anyPermission={["brand:manage"]} />}
              >
                <Route path="brands" element={<ManagerBrands />} />
              </Route>
              <Route
                element={<ProtectedRoute anyPermission={["review:manage"]} />}
              >
                <Route path="reviews" element={<ManageReviews />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </PrimeReactProvider>
  );
};

export default App;
