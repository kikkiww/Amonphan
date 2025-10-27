// import { RxArchive, RxPerson, RxReader } from "react-icons/rx";
// import { IoGridOutline } from "react-icons/io5";
// import { FiShoppingBag } from "react-icons/fi";
// import { FiLogOut } from "react-icons/fi";
// import { Link, useNavigate } from "react-router-dom";
// import "../../styles/Shopsideber.css";

// export default function Shopsideber({ shopName }) {
//   const navigate = useNavigate();
//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     localStorage.removeItem("username");
//     localStorage.removeItem("email");
//     localStorage.removeItem("member_email");
//     navigate("/signin");
//   };
//   return (
//     <div className="shopsidebar">
//       <div className="shopsidebar-top">
//         <div className="shop-info">
//           <img
//             src="../../../src/assets/hikun-Photoroom.png"
//             alt="User Avatar"
//             className="avatar"
//           />
//           <p>{shopName || "ยังไม่มีชื่อร้าน"}</p>
//         </div>

//         <ul className="shopsidebar-menu">
//           <li>
//             <Link
//               to="/shop/dashboard"
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 gap: "8px",
//                 textDecoration: "none",
//                 color: "#333",
//               }}
//             >
//               <IoGridOutline size={22} /> หน้าแรก
//             </Link>
//           </li>
//           <li>
//             <Link
//               to="/shop/product"
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 gap: "8px",
//                 textDecoration: "none",
//                 color: "#333",
//               }}
//             >
//               <FiShoppingBag size={22} />
//               สินค้า
//             </Link>
//           </li>
//           <li>
//             <Link
//               to="/shop/orders"
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 gap: "8px",
//                 textDecoration: "none",
//                 color: "#333",
//               }}
//             >
//               <RxReader size={22} /> คำสั่งซื้อ
//             </Link>
//           </li>
//           <li>
//             <Link
//               to="/shop/account"
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 gap: "8px",
//                 textDecoration: "none",
//                 color: "#333",
//               }}
//             >
//               <RxPerson size={22} /> บัญชีร้านค้า
//             </Link>
//           </li>
//         </ul>
//       </div>
//       <div className="logout" onClick={handleLogout}>
//         <FiLogOut size={20} /> Logout
//       </div>
//     </div>
//   );
// }
import { RxArchive, RxPerson, RxReader } from "react-icons/rx";
import { IoGridOutline } from "react-icons/io5";
import { FiShoppingBag, FiLogOut } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/Shopsideber.css";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import Swal from "sweetalert2";

export default function Shopsideber() {
  const navigate = useNavigate();
  const [shopName, setShopName] = useState("");
  const [shopImage, setShopImage] = useState("");
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const token = localStorage.getItem("token");
  const email = localStorage.getItem("email");

  // ✅ โหลดข้อมูลร้านจาก API
  useEffect(() => {
    const fetchShop = async () => {
      try {
        const res = await axios.get(
          "http://localhost/worky/public/api/member/shop/profile",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = res.data.data;

        setShopName(data.shop_name || "ยังไม่มีชื่อร้าน");

        if (data.shop_image?.startsWith("http")) {
          // รูปจาก Cloudinary
          setShopImage(data.shop_image);
        } else if (data.shop_image) {
          // รูปจาก local uploads
          setShopImage(
            `http://localhost/worky/public/uploads/shops/${data.shop_image}`
          );
        } else {
          setShopImage(
            "http://localhost/worky/public/uploads/shops/default.png"
          );
        }

        console.log("Shop image from API:", data.shop_image);
      } catch (err) {
        console.error("โหลดข้อมูลร้านล้มเหลว:", err);
      }
    };

    if (token) fetchShop();
  }, [token, email]);

  // ✅ Logout
  const handleLogout = () => {
    localStorage.clear();
    navigate("/signin");
  };

  // ✅ คลิกที่รูปเพื่อเปลี่ยนรูป
  const handleImageClick = () => {
    fileInputRef.current.click();
  };

  // ✅ เมื่อเลือกรูปใหม่
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file)); // แสดง preview ทันที

    const formData = new FormData();
    formData.append("shop_image", file);

    try {
      const res = await axios.post(
        "http://localhost/worky/public/api/member/shop/update-image",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const newUrl = res.data.data.shop_image_url;

      Swal.fire({
        icon: "success",
        title: "อัปเดตรูปร้านค้าสำเร็จ!",
        text: "รูปร้านของคุณถูกอัปโหลดเรียบร้อย 🎉",
        timer: 2000,
        showConfirmButton: false,
      });

      setShopImage(newUrl);
      setPreview(null);
    } catch (err) {
      console.error("อัปโหลดรูปร้านล้มเหลว:", err);
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "ไม่สามารถอัปโหลดรูปร้านได้ กรุณาลองใหม่",
      });
    }
  };

  return (
    <div className="shopsidebar">
      <div className="shopsidebar-top">
        <div className="shop-info">
          {/* ✅ รูปร้าน */}
          <div className="profile-image-container">
            {preview || shopImage ? (
              <img
                src={preview || shopImage}
                alt="Shop Avatar"
                className="avatar"
                onClick={handleImageClick}
                title="คลิกเพื่อเปลี่ยนรูปร้านค้า"
                onError={(e) => {
                  e.target.src = "/worky/public/uploads/shops/default.png"; // รูป fallback
                }}
              />
            ) : (
              <div
                className="avatar-placeholder"
                onClick={handleImageClick}
                title="คลิกเพื่ออัปโหลดรูป"
              >
                ยังไม่มีรูป
              </div>
            )}
          </div>

          {/* ✅ input file แบบซ่อน */}
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: "none" }}
          />

          <p>{shopName || "ยังไม่มีชื่อร้าน"}</p>
        </div>

        <ul className="shopsidebar-menu">
          <li>
            <Link to="/shop/dashboard" className="sidebar-link">
              <IoGridOutline size={22} /> หน้าแรก
            </Link>
          </li>
          <li>
            <Link to="/shop/product" className="sidebar-link">
              <FiShoppingBag size={22} /> สินค้า
            </Link>
          </li>
          <li>
            <Link to="/shop/orders" className="sidebar-link">
              <RxReader size={22} /> คำสั่งซื้อ
            </Link>
          </li>
          <li>
            <Link to="/shop/account" className="sidebar-link">
              <RxPerson size={22} /> บัญชีร้านค้า
            </Link>
          </li>
        </ul>
      </div>

      <div className="logout" onClick={handleLogout}>
        <FiLogOut size={20} /> Logout
      </div>
    </div>
  );
}
