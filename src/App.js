import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./components/ToastProvider";
import { LanguageProvider } from "./context/LanguageContext";
import ProtectedRoute from "./components/ProtectedRoute";

/* ================= ADMIN LAYOUTS AND PAGES ================= */
import AppLayout from "./components/AppLayout";
import Dashboard from "./admin/pages/dashboard/Dashboard";
import ProductList from "./admin/pages/product/ProductList";
import InsertProduct from "./admin/pages/product/CreateProduct";
import Inventory from "./admin/pages/stock/Inventory";
import Orders from "./admin/pages/order/Orders";
import Promotions from "./admin/pages/promotion/Promotions";
import Customers from "./admin/pages/customer/Customers";
import SalePage from "./admin/pages/sale/SalePage";
import CategoryList from "./admin/pages/category/CategoryList";
import BrandList from "./admin/pages/brand/BrandList";
import PurchaseReport from "./admin/pages/report/PurchaseReport";
import SalesReport from "./admin/pages/report/SalesReport";
import StockReport from "./admin/pages/report/StockReport";
import Profile from "./admin/pages/profile/Profile";
import Suppliers from "./admin/pages/suppliers/Suppliers";
import SupplyCreate from "./admin/pages/supplies/SupplyCreate";
import Supplies from "./admin/pages/supplies/Supplies";
import SupplyItems from "./admin/pages/supplies/SupplyItems";

/* ================= AUTH PAGES ================= */
import SignIn from "./auth/SignIn";
import SignUp from "./auth/SignUp";
import ForgotPassword from "./auth/ForgotPassword";
import VerifyResetCode from "./auth/VerifyResetCode";
import ResetPassword from "./auth/ResetPassword";

/* ================= CLIENT LAYOUT & PAGES ================= */
import ClientLayout from "./client/layout/ClientLayout";
import Home from "./client/pages/home/Home";
import Shop from "./client/pages/product/Shop";
import ProductDetails from "./client/pages/product/ProductDetails";
import Cart from "./client/pages/cart/Cart";
import Wishlish from "./client/pages/cart/Wishlish";
import LoggedOut from "./client/pages/logout/LoggedOut";
import UserProfile from "./client/pages/home/UserProfile";
import KhqrPayment from "./client/pages/payment/KhqrPayment";
import ExpiringProducts from "./admin/pages/product/ExpiringProducts";

export default function App() {
  return (
    <>
      <LanguageProvider>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              {/* ===== Default redirect to client home ===== */}
              <Route path="/" element={<Navigate to="/client" replace />} />

              {/* ================= CLIENT ROUTES ================= */}
              <Route path="/client" element={<ClientLayout />}>
                <Route index element={<Home />} /> {/* /client */}
                <Route path="shop" element={<Shop />} />
                <Route path="product/:id" element={<ProductDetails />} />
                <Route path="cart" element={<Cart />} />
                <Route path="wishlist" element={<Wishlish />} />
                <Route path="logged-out" element={<LoggedOut />} />
                <Route path="account" element={<UserProfile />} />
                <Route path="verify" element={<VerifyResetCode />} />
                <Route path="reset-pass" element={<ResetPassword />} />
              </Route>

              {/* ================= AUTH ROUTES ================= */}
              <Route path="/auth/sign-in" element={<SignIn />} />
              <Route path="/auth/sign-up" element={<SignUp />} />
              <Route
                path="/auth/forgot-password"
                element={<ForgotPassword />}
              />

              {/* ================= PAYMENT ================= */}
              <Route path="/payment/khqr" element={<KhqrPayment />} />

              {/* ================= ADMIN ROUTES ================= */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="products" element={<ProductList />} />
                <Route path="products/new" element={<InsertProduct />} />
                <Route path="inventory" element={<Inventory />} />
                <Route path="orders" element={<Orders />} />
                <Route path="promotions" element={<Promotions />} />
                <Route path="customers" element={<Customers />} />
                <Route path="sale" element={<SalePage />} />
                <Route path="category-list" element={<CategoryList />} />
                <Route path="brand-list" element={<BrandList />} />
                <Route path="report-purchase" element={<PurchaseReport />} />
                <Route path="report-sale" element={<SalesReport />} />
                <Route path="report-stock" element={<StockReport />} />
                <Route path="supplier" element={<Suppliers />} />
                <Route path="supplies" element={<SupplyCreate />} />
                <Route path="supplies-list" element={<Supplies />} />
                <Route path="supplies-item" element={<SupplyItems />} />
                <Route path="profile" element={<Profile />} />
                <Route path="expire-product" element={<ExpiringProducts />} />
              </Route>

              {/* ===== 404 Catch-All ===== */}
              <Route
                path="*"
                element={
                  <h1 className="text-center text-2xl mt-10">
                    404 | Page Not Found
                  </h1>
                }
              />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </LanguageProvider>

      <Toaster position="top-left" reverseOrder={false} />
    </>
  );
}
