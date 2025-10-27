// import { useShop } from "../../context/Shopcontext";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";

// export default function ShopSuccess() {
//   const { shopData } = useShop();
//   const navigate = useNavigate();

//   const handleSubmit = async () => {
//     try {
//       const _res = await axios.post(
//         "http://localhost/worky/public/api/member/open-shop",
//         {
//           shop_name: shopData.shop_name,
//           account_number: shopData.promptpay_number, // ใช้ promptpay_number map ไป account_number
//           promptpay_type: shopData.promptpay_type, // mobile หรือ citizen_id
//           account_name: shopData.account_name,
//         },
//         {
//           headers: {
//             Authorization: `Bearer ${localStorage.getItem("token")}`,
//           },
//         }
//       );

//       alert("เปิดร้านสำเร็จ");
//       navigate("/shop/dashboard");
//     } catch (err) {
//       console.error(err);
//       alert("เกิดข้อผิดพลาดในการเปิดร้าน");
//     }
//   };

//   return (
//     <div className="shop-payment-setup">
//       <div className="setup-progress">
//         <div className="step completed">ตั้งชื่อร้าน</div>
//         <div className="step completed">วิธีรับเงินของคุณ</div>
//         <div className="step active">เริ่มขาย</div>
//       </div>

//       <h2>ตรวจสอบข้อมูลร้าน</h2>
//       <p>คุณพร้อมเปิดร้านหรือยัง?</p>

//       <div className="shop-success">
//         <p>
//           <strong>ชื่อร้าน:</strong> {shopData?.shop_name}
//         </p>
//         <p>
//           <strong>วิธีรับเงิน:</strong> PromptPay (
//           {shopData.promptpay_type === "mobile" ? "เบอร์มือถือ" : "บัตรประชาชน"}
//           )
//         </p>
//         <p>
//           <strong>หมายเลข PromptPay:</strong> {shopData.promptpay_number}
//         </p>
//         <p>
//           <strong>ชื่อบัญชี:</strong> {shopData.account_name}
//         </p>

//         <button className="confirm-btn" onClick={handleSubmit}>
//           ยืนยันและเปิดร้าน
//         </button>
//       </div>
//     </div>
//   );
// }
import React from "react";
import { useShop } from "../../context/Shopcontext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaStore, FaMoneyBillWave, FaCheckCircle } from "react-icons/fa";
import "../../styles/shop/ShopSuccess.css";
export default function ShopSuccess() {
  const { shopData } = useShop();
  const navigate = useNavigate();

  const handleSubmit = async () => {
    try {
      await axios.post(
        "http://localhost/worky/public/api/member/open-shop",
        {
          shop_name: shopData.shop_name,
          account_number: shopData.promptpay_number,
          promptpay_type: shopData.promptpay_type,
          account_name: shopData.account_name,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      alert("เปิดร้านสำเร็จ!");
      navigate("/shop/dashboard");
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการเปิดร้าน");
    }
  };

  return (
    <div className="shop-success-wrapper">
      {/* 🔹 Progress Steps */}
      <div className="setup-progress">
        <div className="progress-step completed">
          <FaStore /> <span>ตั้งชื่อร้าน</span>
        </div>
        <div className="progress-line"></div>
        <div className="progress-step completed">
          <FaMoneyBillWave /> <span>วิธีรับเงิน</span>
        </div>
        <div className="progress-line"></div>
        <div className="progress-step active">
          <FaCheckCircle /> <span>เริ่มขาย</span>
        </div>
      </div>

      <div className="shop-success-card">
        <h2>พร้อมเปิดร้านของคุณ!</h2>
        <p className="subtitle">
          ตรวจสอบข้อมูลร้านของคุณก่อนกด “ยืนยันเปิดร้าน”
        </p>

        <div className="info-section">
          <div className="info-item">
            <span className="label">ชื่อร้าน</span>
            <span className="value">{shopData.shop_name || "-"}</span>
            {/* <button
              className="edit-btn"
              onClick={() => navigate("/shop/setup/name")}
            >
              แก้ไข
            </button> */}
          </div>

          <div className="info-item">
            <span className="label">วิธีรับเงิน</span>
            <span className="value">
              PromptPay (
              {shopData.promptpay_type === "mobile"
                ? "เบอร์มือถือ"
                : "บัตรประชาชน"}
              )
            </span>
            {/* <button
              className="edit-btn"
              onClick={() => navigate("/shop/setup/payment")}
            >
              แก้ไข
            </button> */}
          </div>

          <div className="info-item">
            <span className="label">หมายเลข PromptPay</span>
            <span className="value">{shopData.promptpay_number}</span>
            {/* <button
              className="edit-btn"
              onClick={() => navigate("/shop/setup/payment")}
            >
              แก้ไข
            </button> */}
          </div>

          <div className="info-item">
            <span className="label">ชื่อบัญชี</span>
            <span className="value">{shopData.account_name}</span>
            {/* <button
              className="edit-btn"
              onClick={() => navigate("/shop/setup/payment")}
            >
              แก้ไข
            </button> */}
          </div>
        </div>

        <div className="confirm-section">
          <button className="confirm-btn" onClick={handleSubmit}>
            ยืนยันเปิดร้าน 🚀
          </button>
        </div>
      </div>
    </div>
  );
}
