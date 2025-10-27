// import React from "react";
// import { useNavigate } from "react-router-dom";
// import { ShopProvider, useShop } from "../../context/Shopcontext";

// export default function ShopNameSetup() {
//   const navigate = useNavigate();
//   const { shopData, updateShopData } = useShop();

//   const handleSubmit = (e) => {
//     const { shop_name } = shopData;
//     e.preventDefault();

//     if (!shop_name.trim()) {
//       alert("กรุณากรอกชื่อร้านของคุณ");
//       return;
//     }

//     updateShopData({ shop_name });
//     navigate("/shop/setup/payment");
//   };

//   return (
//     <div className="shop-setup-container">
//       <div className="setup-progress">
//         <div className="step active">ตั้งชื่อร้าน</div>
//         <div className="step">วิธีรับเงินของคุณ</div>
//         <div className="step">เริ่มขาย</div>
//       </div>
//       <div className="shop-name-box">
//         <h2>ตั้งชื่อร้านของคุณ</h2>
//         <p>คุณสามารถตั้งชื่อชั่วคราวได้ตอนนี้ และเปลี่ยนภายหลังได้เสมอ</p>
//         <form onSubmit={handleSubmit}>
//           <input
//             type="text"
//             placeholder="ใส่ชื่อร้าน"
//             value={shopData.shop_name}
//             onChange={(e) => updateShopData({ shop_name: e.target.value })}
//           />
//           <button type="submit">ถัดไป</button>
//         </form>
//       </div>
//     </div>
//   );
// }
import React from "react";
import { useNavigate } from "react-router-dom";
import { useShop } from "../../context/Shopcontext";
import "../../styles/shop/ShopNameSetup.css";
import { FaStore, FaMoneyBillWave, FaCheckCircle } from "react-icons/fa";

export default function ShopNameSetup() {
  const navigate = useNavigate();
  const { shopData, updateShopData } = useShop();

  const handleSubmit = (e) => {
    e.preventDefault();
    const { shop_name } = shopData;

    if (!shop_name.trim()) {
      alert("กรุณากรอกชื่อร้านของคุณ");
      return;
    }

    updateShopData({ shop_name });
    navigate("/shop/setup/payment");
  };

  return (
    <div className="shop-setup-container">
      <div className="setup-progress">
        <div className="progress-step active">
          <FaStore /> <span>ตั้งชื่อร้าน</span>
        </div>
        <div className="progress-line"></div>
        <div className="progress-step">
          <FaMoneyBillWave /> <span>วิธีรับเงิน</span>
        </div>
        <div className="progress-line"></div>
        <div className="progress-step">
          <FaCheckCircle /> <span>เริ่มขาย</span>
        </div>
      </div>

      <div className="shop-name-card">
        <h1>ตั้งชื่อร้านของคุณ</h1>
        <p>
          ชื่อร้านของคุณจะปรากฏในหน้าร้านและหน้าสินค้า
          <br />
          สามารถแก้ไขได้ทุกเมื่อภายหลัง
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="ใส่ชื่อร้านของคุณที่นี่..."
            value={shopData.shop_name}
            onChange={(e) => updateShopData({ shop_name: e.target.value })}
          />
          <button type="submit">ถัดไป</button>
        </form>
      </div>
    </div>
  );
}
