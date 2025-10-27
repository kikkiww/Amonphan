import React, { useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Payment.css";

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const order = location.state?.order;

  const [timeLeft, setTimeLeft] = useState(1 * 60);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [expired, setExpired] = useState(order?.status_id === 4);

  const handleExpire = useCallback(async () => {
    if (!order?.order_id) return;
    try {
      await axios.put("http://localhost/worky/public/api/expire-order", {
        order_id: order.order_id,
      });
      setExpired(true);
      setMessage("⏰ คำสั่งซื้อนี้หมดเวลาและถูกยกเลิกโดยระบบแล้ว");
    } catch (err) {
      console.error("Expire error:", err);
    }
  }, [order]);

  // นับเวลาถอยหลัง
  useEffect(() => {
    if (!order || expired) return;
    if (timeLeft <= 0) {
      handleExpire();
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, expired, order, handleExpire]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleUpload = async () => {
    if (!file) return alert("กรุณาเลือกไฟล์สลิปก่อน");
    try {
      const formData = new FormData();
      formData.append("order_id", order.order_id);
      formData.append("price", order.total);
      formData.append("slip_image", file);

      const res = await axios.post(
        "http://localhost/worky/public/api/member/upload-slip",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setMessage(res.data.message || "อัปโหลดสลิปเรียบร้อย");
      setTimeout(() => navigate("/orders"), 2000);
    } catch (err) {
      console.error(err);
      setMessage(" เกิดข้อผิดพลาดในการอัปโหลด");
    }
  };

  if (!order) {
    return (
      <div className="payment-wrapper">
        <div className="payment-card">
          <h2>ไม่พบข้อมูลคำสั่งซื้อ</h2>
          <button onClick={() => navigate("/")}>กลับหน้าแรก</button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-wrapper">
      <div className="payment-container">
        <h2 className="payment-title">ชำระเงินคำสั่งซื้อ</h2>
        <p className="subtitle">
          สแกน QR เพื่อชำระเงิน และอัปโหลดสลิปเพื่อยืนยัน
        </p>

        <div className="order-box">
          {/* QR & Summary */}
          <div className="order-summary">
            <h3>สถานะคำสั่งซื้อ</h3>
            <div className="timer">
              เวลาที่เหลือ:{" "}
              {expired ? (
                <span className="expired">หมดเวลา</span>
              ) : (
                <span className="time">{formatTime(timeLeft)}</span>
              )}
            </div>

            {/* แสดง QR */}
            {expired || order.status_id === 4 ? (
              <div className="no-qr">
                <p>⏰ คำสั่งซื้อนี้หมดเวลาแล้ว</p>
                <p>QR Code ไม่สามารถใช้งานได้</p>
              </div>
            ) : order.qr_image ? (
              <img
                src={order.qr_image}
                alt="QR Code"
                className={`qr-image ${expired ? "expired" : ""}`}
              />
            ) : (
              <div className="no-qr">ไม่พบ QR Code</div>
            )}

            <div className="order-info">
              <p>
                <strong>ยอดรวม:</strong> {order.total} บาท
              </p>
              <p>
                <strong>ชื่อบัญชี :</strong> {order.account_name || "-"}
              </p>
            </div>
          </div>

          {/* Upload Slip */}
          <div className="upload-section">
            <h3>อัปโหลดสลิปการโอนเงิน</h3>
            {expired || order.status_id === 4 ? (
              <p className="expired-upload">
                ⛔ ไม่สามารถอัปโหลดสลิปได้ — คำสั่งซื้อหมดเวลาแล้ว
              </p>
            ) : (
              <>
                <div className="upload-box">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                  {file && <p className="file-name">{file.name}</p>}
                </div>
                <p className="file-note">รองรับไฟล์ JPG</p>
                <div className="button-groupp">
                  <button className="confirm-btn" onClick={handleUpload}>
                    ยืนยันการชำระเงิน
                  </button>
                </div>
              </>
            )}
            {message && <p className="message">{message}</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;

// import React, { useEffect, useState, useCallback } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import axios from "axios";
// import "../styles/Payment.css";

// const Payment = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const order = location.state?.order;

//   const [timeLeft, setTimeLeft] = useState(5 * 60);
//   const [file, setFile] = useState(null);
//   const [message, setMessage] = useState("");
//   const [expired, setExpired] = useState(false);

//   const handleExpire = useCallback(async () => {
//     if (!order?.order_id) return;
//     try {
//       await axios.put("http://localhost/worky/public/api/expire-order", {
//         order_id: order.order_id,
//       });
//       setExpired(true);
//       setMessage("คำสั่งซื้อนี้หมดเวลาและถูกยกเลิกโดยระบบแล้ว");
//     } catch (err) {
//       console.error(err);
//     }
//   }, [order]);

//   useEffect(() => {
//     if (!order || expired) return;
//     if (timeLeft <= 0) {
//       handleExpire();
//       return;
//     }
//     const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
//     return () => clearInterval(timer);
//   }, [timeLeft, expired, order, handleExpire]);

//   const formatTime = (secs) => {
//     const m = Math.floor(secs / 60);
//     const s = secs % 60;
//     return `${m}:${s.toString().padStart(2, "0")}`;
//   };

//   const handleUpload = async () => {
//     if (!file) return alert("กรุณาเลือกไฟล์สลิปก่อน");
//     try {
//       const formData = new FormData();
//       formData.append("order_id", order.order_id);
//       formData.append("price", order.total);
//       formData.append("slip_image", file);

//       const res = await axios.post(
//         "http://localhost/worky/public/api/member/upload-slip",
//         formData,
//         { headers: { "Content-Type": "multipart/form-data" } }
//       );

//       setMessage(res.data.message || "อัปโหลดสลิปเรียบร้อย");
//       setTimeout(() => navigate("/orders"), 2000);
//     } catch (err) {
//       console.error(err);
//       setMessage("เกิดข้อผิดพลาดในการอัปโหลด");
//     }
//   };

//   if (!order) {
//     return (
//       <div className="payment-wrapper">
//         <div className="payment-card">
//           <h2>ไม่พบข้อมูลคำสั่งซื้อ</h2>
//           <button onClick={() => navigate("/")}>กลับหน้าแรก</button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="payment-wrapper">
//       <div className="payment-container">
//         <h2 className="payment-title">ชำระเงินคำสั่งซื้อ</h2>
//         <p className="subtitle">
//           สแกน QR เพื่อชำระเงิน และอัปโหลดสลิปเพื่อยืนยัน
//         </p>

//         <div className="order-box">
//           {/* QR & Summary */}
//           <div className="order-summary">
//             <h3>สถานะคำสั่งซื้อ</h3>
//             <div className="timer">
//               เวลาที่เหลือ:{" "}
//               {expired ? (
//                 <span className="expired">หมดเวลา</span>
//               ) : (
//                 <span className="time">{formatTime(timeLeft)}</span>
//               )}
//             </div>
//             {order.qr_image ? (
//               <img src={order.qr_image} alt="QR Code" className="qr-image" />
//             ) : (
//               <div className="no-qr">ไม่พบ QR Code</div>
//             )}

//             <div className="order-info">
//               <p>
//                 <strong>ยอดรวม:</strong> {order.total} บาท
//               </p>
//               <p>
//                 <strong>ชื่อผู้รับเงิน:</strong> {order.account_name || "-"}
//               </p>
//               <p>
//                 <strong>PromptPay:</strong> {order.account_number}
//               </p>
//             </div>
//           </div>

//           {/* Upload Slip */}
//           <div className="upload-section">
//             <h3>อัปโหลดสลิปการโอนเงิน</h3>
//             <div className="upload-box">
//               <input
//                 type="file"
//                 accept="image/*"
//                 onChange={(e) => setFile(e.target.files[0])}
//               />
//               {file && <p className="file-name">{file.name}</p>}
//             </div>
//             <p className="file-note">รองรับไฟล์ JPG</p>

//             <div className="button-groupp">
//               <button className="confirm-btn" onClick={handleUpload}>
//                 ยืนยันการชำระเงิน
//               </button>
//             </div>
//             {message && <p className="message">{message}</p>}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Payment;
