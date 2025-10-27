import React from "react";
import { useNavigate } from "react-router-dom";
import { useShop } from "../../context/Shopcontext";
import "../../styles/shop/ShopPaymentSetup.css";
import { FaStore, FaMoneyBillWave, FaCheckCircle } from "react-icons/fa";

export default function ShopPaymentSetup() {
  const { shopData, updateShopData } = useShop();
  const navigate = useNavigate();

  const handleNext = () => {
    const { promptpay_number, promptpay_type, account_name } = shopData;
    if (!promptpay_type) return alert("กรุณาเลือกประเภทพร้อมเพย์");
    if (!promptpay_number.trim()) return alert("กรุณากรอกหมายเลขพร้อมเพย์");
    if (!account_name.trim()) return alert("กรุณากรอกชื่อบัญชี");
    navigate("/shop/setup/success");
  };

  return (
    <div className="payment-setup-wrapper">
      {/* 🔹 Progress */}
      <div className="setup-progress">
        <div className="progress-step completed ">
          <FaStore /> <span>ตั้งชื่อร้าน</span>
        </div>
        <div className="progress-line"></div>
        <div className="progress-step active">
          <FaMoneyBillWave /> <span>วิธีรับเงิน</span>
        </div>
        <div className="progress-line"></div>
        <div className="progress-step">
          <FaCheckCircle /> <span>เริ่มขาย</span>
        </div>
      </div>

      {/* 🔸 Card */}
      <div className="payment-card">
        <h2>ตั้งค่าการรับเงินของคุณ</h2>
        <p>เชื่อมบัญชีพร้อมเพย์เพื่อรับเงินจากลูกค้าอย่างปลอดภัยและรวดเร็ว</p>

        <form>
          <div className="input-sectionn">
            <label>เลือกประเภทพร้อมเพย์</label>
            <div className="type-buttons">
              <button
                type="button"
                className={shopData.promptpay_type === "mobile" ? "active" : ""}
                onClick={() => updateShopData({ promptpay_type: "mobile" })}
              >
                📱 เบอร์มือถือ
              </button>
              <button
                type="button"
                className={
                  shopData.promptpay_type === "citizen_id" ? "active" : ""
                }
                onClick={() => updateShopData({ promptpay_type: "citizen_id" })}
              >
                🪪 บัตรประชาชน
              </button>
            </div>
          </div>

          <div className="input-section">
            <label>หมายเลขพร้อมเพย์</label>
            <input
              type="text"
              placeholder="xxxxxxxxxx"
              value={shopData.promptpay_number || ""}
              onChange={(e) =>
                updateShopData({
                  promptpay_number: e.target.value
                    .replace(/\D/g, "")
                    .slice(0, 13),
                })
              }
            />
          </div>

          <div className="input-section">
            <label>ชื่อบัญชี</label>
            <input
              type="text"
              placeholder="ชื่อบัญชีตามจริง"
              value={shopData.account_name || ""}
              onChange={(e) =>
                updateShopData({
                  account_name: e.target.value
                    .replace(/[^ก-๙a-zA-Z0-9\s]/g, "") // ✅ อนุญาตให้มีตัวเลข
                    .slice(0, 50),
                })
              }
            />
          </div>

          <div className="buttons-group">
            <button type="button" className="next" onClick={handleNext}>
              บันทึก
            </button>
            <button
              type="button"
              className="cancel"
              onClick={() => navigate("/shop/setup/name")}
            >
              ย้อนกลับ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
