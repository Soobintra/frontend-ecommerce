import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ToastProvider } from "./components/ToastProvider";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/dashboard/Dashboard";
import ProductList from "./pages/product/ProductList";
import InsertProduct from "./pages/product/CreateProduct";
import { useState } from "react";
import Inventory from "./pages/stock/Inventory";
import Orders from "./pages/order/Orders";
import Promotions from "./pages/promotion/Promotions";
import SettingsPage from "./pages/setting/Setting";
import Customers from "./pages/customer/Customers";
import SignIn from "./pages/auth/SignIn";
import SignUp from "./pages/auth/SignUp";
import ForgotPassword from "./pages/auth/ForgotPassword";
import Notifications from "./pages/message/Notifications";
import ChatPage from "./pages/chat/ChatPage";
import { LanguageProvider } from "./context/LanguageContext";
import CategoryList from "./pages/category/CategoryList";
import UnitList from "./pages/unit/UnitList";
import PurchaseReport from "./pages/report/PurchaseReport";
import SalesReport from "./pages/report/SalesReport";
import StockReport from "./pages/report/StockReport";
import ExpiringProducts from "./pages/product/ExpiringProducts";
import Profile from "./pages/profile/Profile";
export default function App() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <LanguageProvider>
      <Router>
        <ToastProvider>
          <div className="flex h-screen overflow-hidden">
            <Sidebar
              collapsed={collapsed}
              setCollapsed={setCollapsed}
              className="h-screen overflow-y-auto flex-shrink-0 z-50"
            />

            {/* Right side */}
            <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
              {/* Navbar stays visible */}
              <Navbar
                collapsed={collapsed}
                onToggleSidebar={() => setCollapsed((v) => !v)}
                className="sticky top-0 z-10"
              />

              {/* Only this area scrolls on the right */}
              <main className="flex-1 z-10 overflow-y-auto p-4 bg-gray-50">
                <Routes>
                  <Route
                    path="/"
                    element={<Navigate to="/dashboard" replace />}
                  />
                  <Route path="/dashboard" element={<Dashboard />} />

                  <Route path="/products" element={<ProductList />} />
                  <Route
                    path="/expire-product"
                    element={<ExpiringProducts />}
                  />
                  <Route path="/products/new" element={<InsertProduct />} />

                  <Route path="/inventory" element={<Inventory />} />
                  <Route path="/orders" element={<Orders />} />
                  <Route path="/promotions" element={<Promotions />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/customers" element={<Customers />} />
                  <Route path="/auth/sign-in" element={<SignIn />} />
                  <Route path="/auth/sign-up" element={<SignUp />} />
                  <Route
                    path="/auth/forgot-password"
                    element={<ForgotPassword />}
                  />
                  <Route path="/notifications" element={<Notifications />} />
                  <Route path="/chat" element={<ChatPage />} />
                  <Route path="/category-list" element={<CategoryList />} />
                  <Route path="/unit-list" element={<UnitList />} />

                  <Route path="/report-purchase" element={<PurchaseReport />} />
                  <Route path="/report-sale" element={<SalesReport />} />
                  <Route path="/report-stock" element={<StockReport />} />

                  <Route path="/profile" element={<Profile />} />
                </Routes>
              </main>
            </div>
          </div>
        </ToastProvider>
      </Router>
    </LanguageProvider>
  );
}
