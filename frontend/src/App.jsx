import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { ShopProvider } from "./context/Shopcontext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Signin from "./pages/Signin";
import WorksheetDetail from "./components/WorksheetDetail";
import Register from "./pages/Register";
import SearchResult from "./pages/SearchResult";
import UserProfile from "./pages/UserProfile";
import Favorites from "./pages/Favorites";
import Cart from "./pages/Cart";
import TopicResult from "./pages/TopicResult";
import ShopIntro from "./components/shop/ShopIntro";
import ShopNameSetup from "./components/shop/ShopNameSetup";
import ShopPaymentSetup from "./components/shop/ShopPaymentSetup";
import ShopSuccess from "./components/shop/ShopSuccess";
import ShopDashboard from "./pages/shop/ShopDashboard";
import ShopPage from "./pages/shop/ShopPage";
import ShopAccount from "./pages/shop/ShopAccount";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import Paymenthistory from "./pages/Paymenthistory";
import Payment from "./pages/Payment";
import AdminHome from "./pages/admin/Adminhome";
import AdminNavbar from "./components/admin/NavberAd";
import { useLocation } from "react-router-dom";
import ProductList from "./pages/shop/ProductList";
import AddProduct from "./pages/shop/AddProduct";
import AdminProducts from "./pages/admin/AdminProducts";
import ShopOrders from "./pages/shop/ShopOrders";
import AdminAddProduct from "./pages/admin/AdminAddProduct";
import AdminShops from "./pages/admin/AdminShop";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminAccount from "./pages/admin/AdminAccount";
import AdminPendingWorksheets from "./pages/admin/AdminPendingWorksheets";
import AdminManageStructure from "./pages/admin/AdminManageStructure";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState("member");

  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedRole = localStorage.getItem("role");

    if (token) {
      setIsLoggedIn(true);
      setRole(storedRole || "member");
    } else {
      setIsLoggedIn(false);
      setRole("member");
    }
  }, [location]);

  return (
    <>
      {role === "admin" ? (
        <AdminNavbar isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />
      ) : (
        <Navbar isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />
      )}
      <ShopProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin" element={<AdminHome />} />
          <Route
            path="/signin"
            element={<Signin setIsLoggedIn={setIsLoggedIn} />}
          />
          <Route path="/register" element={<Register />} />
          <Route path="/worksheet/:id" element={<WorksheetDetail />} />
          <Route path="/search" element={<SearchResult />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/topic" element={<TopicResult />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/shop/intro" element={<ShopIntro />} />
          <Route path="/shop/setup/name" element={<ShopNameSetup />} />
          <Route path="/shop/setup/payment" element={<ShopPaymentSetup />} />
          <Route path="/shop/setup/success" element={<ShopSuccess />} />
          <Route path="/shop/dashboard" element={<ShopDashboard />} />
          <Route path="/shop/account" element={<ShopAccount />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/paymenthistory" element={<Paymenthistory />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/shop/product" element={<ProductList />} />
          <Route path="/shop/AddProduct" element={<AddProduct />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/shop/orders" element={<ShopOrders />} />
          <Route path="/admin/add-product" element={<AdminAddProduct />} />
          <Route path="/admin/shops" element={<AdminShops />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/account" element={<AdminAccount />} />
          <Route
            path="/admin/pending-worksheets"
            element={<AdminPendingWorksheets />}
          />
          <Route
            path="/admin/manage-structure"
            element={<AdminManageStructure />}
          />
        </Routes>
      </ShopProvider>
    </>
  );
}
