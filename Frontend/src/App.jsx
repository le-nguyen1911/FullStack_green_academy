import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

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
          <Route
            element={
              <ProtectedRoute
                allowedRoles={["SUPER_ADMIN", "ADMIN", "MANAGER", "STAFF_SALE"]}
              />
            }
          >
            <Route path="/manager" element={<ManagerLayout />}>
              <Route index element={<Dashboard />} />
              <Route
                element={
                  <ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN"]} />
                }
              >
                <Route path="roles" element={<ManagerRole />} />
              </Route>
              <Route path="products" element={<ManagerProduct />} />
              <Route path="products/new" element={<ProductForm />} />
              <Route path="products/:id" element={<ProductForm />} />
              <Route path="users" element={<ManagerUser />} />
              <Route path="orders" element={<ManagerOrders />} />
              <Route path="brands" element={<ManagerBrands />} />
              <Route path="categories" element={<ManagerCategories />} />
              <Route path="reviews" element={<ManageReviews />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </PrimeReactProvider>
  );
};

export default App;
