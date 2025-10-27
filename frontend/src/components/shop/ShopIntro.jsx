// import React from "react";
// import { useNavigate } from "react-router-dom";
// import "../../styles/shop.css";

// export default function ShopIntro() {
//   const navigate = useNavigate();

//   return (
//     <div className="shop-intro-container">
//       <div className="shop-intro-content">
//         <h1>เริ่มต้นเปิดร้านขาย Worksheet ของคุณ</h1>
//         <p>สร้างรายได้จากความรู้และไอเดียของคุณวันนี้</p>
//         <button onClick={() => navigate("/shop/setup/name")}>
//           เริ่มต้นเลย
//         </button>
//       </div>
//     </div>
//   );
// }
import React from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/shop.css";
import { FaStore, FaTags, FaMoneyBillWave } from "react-icons/fa";

export default function ShopIntro() {
  const navigate = useNavigate();

  return (
    <div className="shop-intro-container">
      <div className="shop-intro-header">
        <h2></h2>
        <h1>
          เปลี่ยนความรู้ของคุณ...
          <br />
          ให้กลายเป็นรายได้จริง
        </h1>
        <p>
          เริ่มต้นเปิดร้านขายใบงานดิจิทัล (Worksheet) ของคุณได้ง่าย ๆ วันนี้!
        </p>
      </div>

      <div className="shop-steps">
        <div className="step-card orange">
          <FaStore size={36} />
          <h3>1. สร้างร้านของคุณ</h3>
          <p>ออกแบบหน้าร้านของคุณเอง และใส่ข้อมูลสำคัญเพื่อเริ่มขาย</p>
        </div>

        <div className="step-card blue">
          <FaTags size={36} />
          <h3>2. อัปโหลดสินค้า</h3>
          <p>เพิ่มใบงานในหมวดหมู่ต่าง ๆ พร้อมตั้งราคาได้ตามใจ</p>
        </div>

        <div className="step-card green">
          <FaMoneyBillWave size={36} />
          <h3>3. เริ่มขายและรับรายได้</h3>
          <p>เมื่อลูกค้าซื้อ รายได้เข้าบัญชีของคุณทันที</p>
        </div>
      </div>

      <button
        className="shop-start-btn"
        onClick={() => navigate("/shop/setup/name")}
      >
        เริ่มต้นเปิดร้านเลย 🚀
      </button>
    </div>
  );
}
