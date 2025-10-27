import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import axios from "axios";
import "../styles/Orders.css";
import UserSidebar from "../components/UserSidebar";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState(3);
  const [user, setUser] = useState(null);

  const email = localStorage.getItem("email");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [profileRes, orderRes] = await Promise.all([
          fetch(`http://localhost/worky/public/api/member/profile/${email}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`http://localhost/worky/public/api/member/orders/${email}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const profileData = await profileRes.json();
        const orderData = await orderRes.json();

        setUser(profileData.data);
        setOrders(orderData.orders || []);
      } catch (err) {
        console.error("โหลดข้อมูลล้มเหลว:", err);
      }
    };
    loadData();
  }, [email, token]);

  //
  const renderStatusText = (statusId) => {
    const map = {
      1: "ยืนยันคำสั่งซื้อรอชำระเงิน",
      2: "ชำระเงินสมบูรณ์รอการตรวจสอบ",
      3: "คำสั่งซื้อสมบูรณ์",
      4: "ยกเลิกคำสั่งซื้อ (ชำระเงินไม่ทันภายใน 20 นาที)",
      5: "ยกเลิกคำสั่งซื้อโดยผู้ขาย (การชำระเงินไม่ถูกต้อง)",
    };
    return map[statusId] || "ไม่ทราบสถานะ";
  };

  const filteredOrders =
    activeTab === 4
      ? orders.filter((o) => o.status_id === 4 || o.status_id === 5)
      : orders.filter((o) => o.status_id === activeTab);

  // นับเวลาหมดอายุของ QR (ไม่มีการเปลี่ยนแปลง)
  const getRemainingSeconds = (orderTime) => {
    const expire = new Date(orderTime);
    expire.setMinutes(expire.getMinutes() + 5);
    const diff = (expire - new Date()) / 1000;
    return diff > 0 ? Math.floor(diff) : 0;
  };

  //  handlePaymentPopup (ไม่มีการเปลี่ยนแปลง)
  const handlePaymentPopup = async (order) => {
    try {
      const res = await axios.post("http://localhost:4000/generate-qr", {
        mobile: order.promptpay_id,
        amount: Number(order.total),
      });

      if (!res.data?.qr_image) throw new Error("สร้าง QR Code ไม่สำเร็จ");

      const qrImage = res.data.qr_image;
      let remaining = getRemainingSeconds(order.order_at);

      Swal.fire({
        title: "<b>ชำระเงินคำสั่งซื้อ</b>",
        html: `
        <p style="font-size:14px; color:#555; margin-bottom:20px;">
          สแกน QR เพื่อชำระเงิน และอัปโหลดสลิปเพื่อยืนยัน
        </p>

        <div class="swal-payment-box">
          <!-- ฝั่งซ้าย: QR -->
          <div class="swal-order-summary">
            <h3>สถานะคำสั่งซื้อ</h3>
            <div class="timer">
              เวลาที่เหลือ: <span id="timer" class="time">--:--</span>
            </div>

            <img src="${qrImage}" alt="QR Code" class="qr-image" />

            <div class="order-info">
              <p><strong>ยอดรวม:</strong> ${Number(order.total).toFixed(
                2
              )} บาท</p>
              <p><strong>ชื่อผู้รับเงิน:</strong> ${
                order.account_name || "Worky"
              }</p>
            </div>
          </div>

          <!-- ฝั่งขวา: Upload Slip -->
          <div class="swal-upload-section">
            <h3>อัปโหลดสลิปการโอนเงิน</h3>
            <div class="upload-box">
              <input type="file" id="slipFile" accept="image/*" />
              <p class="file-note">รองรับไฟล์ JPG</p>
            </div>
          </div>
        </div>
      `,
        confirmButtonText: "ยืนยันการชำระเงิน",
        cancelButtonText: "ยกเลิก",
        showCancelButton: true,
        confirmButtonColor: "#4caf50",
        cancelButtonColor: "#ccc",
        width: 800,
        padding: "25px 30px",
        background: "#fdfdfd",
        customClass: {
          popup: "payment-modal",
        },
        didOpen: () => {
          const timerEl = Swal.getPopup().querySelector("#timer");
          const interval = setInterval(() => {
            if (remaining > 0) {
              const m = Math.floor(remaining / 60);
              const s = remaining % 60;
              timerEl.textContent = `${m}:${s.toString().padStart(2, "0")}`;
              remaining -= 1;
            } else {
              timerEl.textContent = "หมดเวลา";
              timerEl.classList.add("expired");
              clearInterval(interval);
              // ปิดการอัปโหลด
              const qr = Swal.getPopup().querySelector(".qr-image");
              const box = Swal.getPopup().querySelector(".upload-box");
              if (qr) qr.classList.add("expired");
              if (box) box.style.pointerEvents = "none";
            }
          }, 1000);
        },
        preConfirm: () => {
          const fileInput = Swal.getPopup().querySelector("#slipFile");
          if (!fileInput.files[0]) {
            Swal.showValidationMessage("กรุณาเลือกไฟล์สลิปก่อน");
            return false;
          }
          return fileInput.files[0];
        },
      }).then(async (result) => {
        if (result.isConfirmed && remaining > 0) {
          const file = result.value;
          const formData = new FormData();
          formData.append("order_id", order.order_id);
          formData.append("price", order.total);
          formData.append("slip_image", file);

          await axios.post(
            "http://localhost/worky/public/api/member/upload-slip",
            formData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
              },
            }
          );

          Swal.fire({
            title: "อัปโหลดสำเร็จ!",
            text: "รอการตรวจสอบการชำระเงิน",
            icon: "success",
            confirmButtonColor: "#2e7d32",
          });

          setOrders((prev) =>
            prev.map((o) =>
              o.order_id === order.order_id ? { ...o, status_id: 2 } : o
            )
          );
        } else if (remaining <= 0) {
          Swal.fire({
            title: "หมดเวลาแล้ว",
            text: "คำสั่งซื้อนี้หมดเวลาและถูกยกเลิก",
            icon: "warning",
            confirmButtonColor: "#c0392b",
          });
        }
      });
    } catch (err) {
      Swal.fire({
        title: "เกิดข้อผิดพลาด",
        text: err.message,
        icon: "error",
      });
    }
  };
  const handleViewDetails = (order) => {
    const itemList =
      order.items?.map((i) => {
        const img = i.preview_image
          ? `http://localhost/worky/public/uploads/worksheets/${i.preview_image}`
          : "http://localhost/worky/public/uploads/no-image.png";
        return `
      <div class="detail-item-card">
        <img src="${img}" class="detail-thumb" alt="preview">
        <div class="detail-info">
          <p class="detail-name">${i.worksheet_name}</p>
          <p class="detail-price">${i.worksheet_price} บาท</p>
        </div>
      </div>`;
      }) || [];

    Swal.fire({
      title: "รายละเอียดคำสั่งซื้อ",
      html: `
    <div class="order-detail-modal">
      <div class="detail-header">
        <span class="order-id">รหัสคำสั่งซื้อ: ${order.order_id}</span>
      </div>

      <div class="detail-section">
        <h4></h4>
        <div class="detail-list">${itemList.join("")}</div>
      </div>

      <div class="detail-summary">
        <div class="summary-row">
          <span class="label">วันที่สั่งซื้อ</span>
          <span class="value">${
            order.order_at
              ? new Date(order.order_at).toLocaleDateString("th-TH", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })
              : "-"
          }</span>
        </div>

        <div class="summary-row">
          <span class="label">ยอดรวมทั้งหมด</span>
          <span class="value total">${order.total} บาท</span>
        </div>

        <div class="summary-row">
          <span class="label">วิธีการชำระเงิน</span>
          <span class="value">${
            order.promptpay_id ? "PromptPay (QR Code)" : "-"
          }</span>
        </div>

        <div class="summary-row">
          <span class="label">สถานะคำสั่งซื้อ</span>
          <span class="value status">${renderStatusText(order.status_id)}</span>
        </div>
      </div>
    </div>
    `,
      width: 500,
      confirmButtonText: "ปิดหน้าต่าง",
      confirmButtonColor: "#4CAF50",
      customClass: {
        popup: "detail-popup",
      },
    });
  };

  return (
    <div className="user-layout">
      <UserSidebar user={user} />
      <div className="orders-page fade-in">
        <h3 className="page-title"> คำสั่งซื้อของฉัน</h3>

        {/* 🔹 Tabs */}
        <div className="order-tabs">
          {[
            { id: 1, label: "รอชำระเงิน" },
            { id: 2, label: "รอตรวจสอบ" },
            { id: 3, label: "สำเร็จ" },
            { id: 4, label: "ยกเลิก" },
          ].map((tab) => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 🔹 ตารางคำสั่งซื้อ */}
        <div className="table-container">
          <table className="orders-table">
            <thead>
              <tr>
                <th>วันเวลาที่สั่งซื้อ</th>
                <th>สินค้า</th>
                <th>ราคา</th>
                <th>สถานะ</th>
                <th>การจัดการ</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty">
                    ไม่มีคำสั่งซื้อ
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.order_id}>
                    <td>
                      {new Date(order.order_at).toLocaleString("th-TH", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td>{order.items?.[0]?.worksheet_name || "—"}</td>
                    <td>{order.total}฿</td>
                    <td className={`status-cell status-${order.status_id}`}>
                      {renderStatusText(order.status_id)}
                    </td>

                    <td>
                      {order.status_id === 1 ? (
                        <button
                          className="upload-btn"
                          onClick={() => handlePaymentPopup(order)}
                        >
                          ชำระเงิน
                        </button>
                      ) : order.status_id === 2 ? (
                        <button
                          className="details-btn"
                          onClick={() => handleViewDetails(order)}
                        >
                          🔍 รายละเอียด
                        </button>
                      ) : order.status_id === 3 ? (
                        <button
                          className="details-btn"
                          onClick={() => handleViewDetails(order)}
                        >
                          🔍 รายละเอียด
                        </button>
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
