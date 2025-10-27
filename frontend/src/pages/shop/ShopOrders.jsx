// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import Shopsideber from "../../components/shop/Shopsideber";
// import "../../styles/shop/ShopOrders.css";

// const ShopOrders = () => {
//   const [orders, setOrders] = useState([]);
//   const [shop, setShop] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [selectedOrder, setSelectedOrder] = useState(null); // ✅ เก็บข้อมูลคำสั่งซื้อที่เลือก
//   const [modalOpen, setModalOpen] = useState(false); // ✅ เปิด/ปิด modal
//   const [modalLoading, setModalLoading] = useState(false);

//   const token = localStorage.getItem("token");
//   const member_email = localStorage.getItem("member_email");

//   // ✅ โหลดข้อมูลร้าน
//   useEffect(() => {
//     const fetchShop = async () => {
//       try {
//         const res = await axios.get(
//           `http://localhost/worky/public/api/member/my-shop`,
//           {
//             params: { member_email },
//             headers: token ? { Authorization: `Bearer ${token}` } : undefined,
//           }
//         );
//         setShop(res.data.data || res.data || {});
//       } catch (err) {
//         console.error("โหลดข้อมูลร้านล้มเหลว:", err);
//       }
//     };
//     fetchShop();
//   }, [member_email, token]);

//   // โหลดคำสั่งซื้อ
//   useEffect(() => {
//     const fetchOrders = async () => {
//       try {
//         const res = await axios.get(
//           "http://localhost/worky/public/api/shop/orders/pending",
//           {
//             headers: token ? { Authorization: `Bearer ${token}` } : undefined,
//           }
//         );
//         setOrders(res.data.data || []);
//       } catch (err) {
//         console.error("ไม่สามารถโหลดคำสั่งซื้อได้:", err);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchOrders();
//   }, [token]);

//   //  เปิด Modal และโหลดรายละเอียดคำสั่งซื้อ
//   const handleViewDetails = async (id) => {
//     setModalLoading(true);
//     setModalOpen(true);
//     try {
//       const res = await axios.get(
//         `http://localhost/worky/public/api/shop/order/${id}`,
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setSelectedOrder(res.data.data || []);
//     } catch (err) {
//       console.error("ไม่สามารถโหลดรายละเอียดคำสั่งซื้อได้:", err);
//     } finally {
//       setModalLoading(false);
//     }
//   };

//   //  เปลี่ยนสถานะ (อนุมัติ / ปฏิเสธ)
//   const handleStatusUpdate = async (order_id, status) => {
//     try {
//       await axios.post(
//         `http://localhost/worky/public/api/shop/order/${order_id}/status`,
//         { status },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       alert(
//         status === "approved" ? "อนุมัติคำสั่งซื้อแล้ว" : "ปฏิเสธคำสั่งซื้อแล้ว"
//       );
//       setModalOpen(false);

//       const res = await axios.get(
//         "http://localhost/worky/public/api/shop/orders/pending",
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setOrders(res.data.data || []);
//     } catch (err) {
//       console.error("อัปเดตสถานะล้มเหลว:", err);
//       alert("ไม่สามารถอัปเดตสถานะได้");
//     }
//   };

//   if (loading) return <p className="loading">กำลังโหลดข้อมูล...</p>;

//   return (
//     <div className="shop-dashboard">
//       <Shopsideber shopName={shop?.shop?.shop_name} />

//       <div className="shop-page" style={{ paddingTop: "80px", flexGrow: 1 }}>
//         <div className="header-actions">
//           <h4>รายการคำสั่งซื้อ</h4>
//         </div>

//         {orders.length > 0 ? (
//           <table className="orders-table">
//             <thead>
//               <tr>
//                 <th>วันเวลาที่สั่งซื้อ</th>
//                 <th>รหัสคำสั่งซื้อ</th>
//                 <th>สถานะ</th>
//                 <th>สลิป</th>
//                 <th>ตรวจสอบ</th>
//               </tr>
//             </thead>
//             <tbody>
//               {orders.map((o, i) => {
//                 const orderDate = o.order_at
//                   ? new Date(o.order_at).toLocaleDateString("en-GB", {
//                       day: "2-digit",
//                       month: "2-digit",
//                       year: "numeric",
//                     })
//                   : "-";

//                 const orderTime = o.order_at
//                   ? new Date(o.order_at).toLocaleTimeString("th-TH", {
//                       hour: "2-digit",
//                       minute: "2-digit",
//                     })
//                   : "-";

//                 return (
//                   <tr key={i}>
//                     <td>
//                       {orderDate}&nbsp;&nbsp;{orderTime}
//                     </td>
//                     <td>{o.order_id}</td>
//                     <td>
//                       <span
//                         className={`status-badge ${
//                           o.receipt_status || "pending"
//                         }`}
//                       >
//                         {o.receipt_status === "approved"
//                           ? "ยืนยันคำสั่งซื้อ"
//                           : o.receipt_status === "rejected"
//                           ? "ยกเลิกคำสั่งซื้อ"
//                           : "รอตรวจสอบ"}
//                       </span>
//                     </td>
//                     <td>
//                       {o.slip_image ? (
//                         <a
//                           href={`http://localhost/worky/public/uploads/slips/${o.slip_image}`}
//                           target="_blank"
//                           rel="noopener noreferrer"
//                         >
//                           ดูสลิป
//                         </a>
//                       ) : (
//                         "-"
//                       )}
//                     </td>
//                     <td>
//                       <button
//                         className="view-btn"
//                         onClick={() => handleViewDetails(o.order_id)}
//                       >
//                         ตรวจสอบ
//                       </button>
//                     </td>
//                   </tr>
//                 );
//               })}
//             </tbody>
//           </table>
//         ) : (
//           <div className="empty">
//             <p>ยังไม่มีคำสั่งซื้อในร้านของคุณ</p>
//           </div>
//         )}
//       </div>

//       {modalOpen && (
//         <div className="modern-overlay">
//           <div className="modern-modal">
//             {/* ปุ่มปิดมุมขวาบน */}
//             <button
//               className="close-modern"
//               onClick={() => setModalOpen(false)}
//               aria-label="Close modal"
//             >
//               ✕
//             </button>

//             {modalLoading ? (
//               <p className="loading-text">กำลังโหลดข้อมูลคำสั่งซื้อ...</p>
//             ) : selectedOrder && selectedOrder.length > 0 ? (
//               <>
//                 <h2 className="modal-title">
//                   รายละเอียดคำสั่งซื้อ #{selectedOrder[0].order_id}
//                 </h2>

//                 <div className="order-info-card">
//                   <h3>ข้อมูลผู้สั่งซื้อ</h3>
//                   <div className="info-grid">
//                     <p>
//                       <strong>ชื่อ:</strong> {selectedOrder[0].firstname}{" "}
//                       {selectedOrder[0].lastname}
//                     </p>
//                     <p>
//                       <strong>อีเมล:</strong> {selectedOrder[0].member_email}
//                     </p>
//                     <p>
//                       <strong>เบอร์โทร:</strong> {selectedOrder[0].phone}
//                     </p>
//                     <p>
//                       <strong>ยอดชำระ:</strong>{" "}
//                       <span className="paid">
//                         {selectedOrder[0].paid_amount} บาท
//                       </span>
//                     </p>
//                   </div>
//                 </div>

//                 {/* 🔹 รายการสินค้า */}
//                 <div className="product-section">
//                   <h3>รายการสินค้า</h3>
//                   <div className="product-list">
//                     {selectedOrder.map((item, i) => (
//                       <div key={i} className="product-item">
//                         <img
//                           src={`http://localhost/worky/public/uploads/worksheets/${item.preview_image}`}
//                           alt={item.worksheet_name}
//                           className="product-thumb"
//                         />
//                         <div className="product-detail">
//                           <p className="product-name">{item.worksheet_name}</p>
//                           <p className="product-price">
//                             {item.worksheet_price} บาท
//                           </p>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>

//                 {/* 🔹 รูปสลิป */}
//                 <div className="slip-section">
//                   <h3>หลักฐานการชำระเงิน</h3>
//                   {selectedOrder[0].slip_image ? (
//                     <img
//                       src={`http://localhost/worky/public/uploads/slips/${selectedOrder[0].slip_image}`}
//                       alt="slip"
//                       className="slip-image"
//                     />
//                   ) : (
//                     <p className="no-slip">ไม่มีรูปสลิป</p>
//                   )}
//                 </div>

//                 {/* 🔹 ปุ่มดำเนินการ */}
//                 <div className="modal-actions">
//                   <button
//                     className="approve-btn"
//                     onClick={() =>
//                       handleStatusUpdate(selectedOrder[0].order_id, "approved")
//                     }
//                   >
//                     อนุมัติ
//                   </button>
//                   <button
//                     className="reject-btn"
//                     onClick={() =>
//                       handleStatusUpdate(selectedOrder[0].order_id, "rejected")
//                     }
//                   >
//                     ปฏิเสธ
//                   </button>
//                 </div>
//               </>
//             ) : (
//               <p className="no-data">ไม่พบข้อมูลคำสั่งซื้อ</p>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default ShopOrders;
import React, { useEffect, useState } from "react";
import axios from "axios";
import ShopSidebar from "../../components/shop/Shopsideber";
import "../../styles/admin/AdminOrders.css"; // ใช้ CSS ใหม่ของคุณได้เลย

const ShopOrders = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [shop, setShop] = useState(null);

  const token = localStorage.getItem("token");
  const member_email = localStorage.getItem("member_email");

  useEffect(() => {
    const fetchShop = async () => {
      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/member/my-shop`,
          {
            params: { member_email },
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );
        setShop(res.data.data || res.data || {});
      } catch (err) {
        console.error("โหลดข้อมูลร้านล้มเหลว:", err);
      }
    };
    fetchShop();
  }, [member_email, token]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get(
          "http://localhost/worky/public/api/shop/orders/pending",
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );
        setOrders(res.data.data || []);
      } catch (err) {
        console.error("โหลดคำสั่งซื้อไม่สำเร็จ:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [token]);

  const handleViewDetails = async (id) => {
    setModalOpen(true);
    setSelectedOrder(null);
    try {
      const res = await axios.get(
        `http://localhost/worky/public/api/shop/order/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSelectedOrder(res.data.data || []);
    } catch (err) {
      console.error("โหลดรายละเอียดคำสั่งซื้อไม่สำเร็จ:", err);
    }
  };

  const handleStatusUpdate = async (order_id, status) => {
    if (
      !window.confirm(
        `ยืนยันการ${
          status === "approved" ? "อนุมัติ" : "ปฏิเสธ"
        }คำสั่งซื้อนี้หรือไม่?`
      )
    )
      return;
    try {
      await axios.post(
        `http://localhost/worky/public/api/shop/order/${order_id}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(
        status === "approved"
          ? "✅ อนุมัติคำสั่งซื้อแล้ว"
          : "❌ ปฏิเสธคำสั่งซื้อแล้ว"
      );
      setModalOpen(false);
      const res = await axios.get(
        "http://localhost/worky/public/api/shop/orders/pending",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOrders(res.data.data || []);
    } catch (err) {
      console.error("อัปเดตสถานะล้มเหลว:", err);
      alert("ไม่สามารถอัปเดตสถานะได้");
    }
  };

  if (loading) return <p className="loading">กำลังโหลดข้อมูล...</p>;

  return (
    <div className="shop-dashboard">
      <ShopSidebar shopName={shop?.shop?.shop_name} />

      <div className="shop-page">
        <div className="header-actions">
          <h4>รายการคำสั่งซื้อของร้านฉัน</h4>
        </div>

        {orders.length > 0 ? (
          <table className="orders-table">
            <thead>
              <tr>
                <th>วันเวลาที่สั่งซื้อ</th>
                <th>รหัสคำสั่งซื้อ</th>
                <th>สถานะ</th>
                {/* <th>สลิป</th> */}
                <th>ตรวจสอบ</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o, i) => (
                <tr key={i}>
                  <td>
                    {new Date(o.order_at)
                      .toLocaleString("th-TH", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })
                      .replace(",", "")}
                  </td>
                  <td className="order-id">{o.order_id}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        o.receipt_status || "pending"
                      }`}
                    >
                      {o.receipt_status === "approved"
                        ? "ยืนยันแล้ว"
                        : o.receipt_status === "rejected"
                        ? "ยกเลิก"
                        : "รอตรวจสอบ"}
                    </span>
                  </td>
                  {/* <td>
                    {o.slip_image ? (
                      <button
                        className="slip-btn"
                        onClick={() =>
                          window.open(
                            `http://localhost/worky/public/uploads/slips/${o.slip_image}`,
                            "_blank"
                          )
                        }
                      >
                        ดูสลิป
                      </button>
                    ) : (
                      "-"
                    )}
                  </td> */}
                  <td>
                    <button
                      className="approve-btn"
                      onClick={() => handleViewDetails(o.order_id)}
                    >
                      ตรวจสอบ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty">
            <p>ยังไม่มีคำสั่งซื้อรอตรวจสอบ</p>
          </div>
        )}
      </div>

      {/* ✅ Modal รายละเอียดคำสั่งซื้อ */}
      {modalOpen && selectedOrder && (
        <div className="modern-overlay" onClick={() => setModalOpen(false)}>
          <div
            className="modern-modal order-verify-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-modern"
              onClick={() => setModalOpen(false)}
            >
              ✕
            </button>

            <h2 className="modal-title">
              รายละเอียดคำสั่งซื้อ #{selectedOrder[0].order_id}
            </h2>

            <div className="order-content">
              <div className="order-left">
                <div className="order-info-card">
                  <h3>ข้อมูลลูกค้า</h3>
                  <div className="info-grid">
                    <p>
                      <strong>ชื่อ:</strong> {selectedOrder[0].firstname}{" "}
                      {selectedOrder[0].lastname}
                    </p>{" "}
                    <p>
                      <strong>อีเมล:</strong> {selectedOrder[0].member_email}
                    </p>
                    <p>
                      <strong>โทร:</strong> {selectedOrder[0].phone}
                    </p>
                  </div>
                </div>

                <div className="product-section">
                  <h3>รายการสินค้า</h3>
                  <div className="product-list compact">
                    {selectedOrder.map((item, i) => (
                      <div key={i} className="product-item">
                        <div className="product-image-wrapper">
                          <img
                            src={`http://localhost/worky/public/uploads/worksheets/${item.preview_image}`}
                            alt={item.worksheet_name}
                            className="product-thumb"
                          />
                        </div>
                        <div className="product-detail">
                          <p className="product-name">{item.worksheet_name}</p>
                          <p className="product-price">
                            {parseFloat(item.worksheet_price).toFixed(2)} บาท
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="summary-section">
                  <p className="total-label">ยอดชำระสุทธิ</p>
                  <p className="total-amount">
                    {parseFloat(selectedOrder[0].paid_amount).toFixed(2)} บาท
                  </p>
                </div>
              </div>

              <div className="order-right">
                <h3>หลักฐานการชำระเงิน</h3>
                {selectedOrder[0].slip_image ? (
                  <img
                    src={`http://localhost/worky/public/uploads/slips/${selectedOrder[0].slip_image}`}
                    alt="slip"
                    className="slip-preview-large"
                  />
                ) : (
                  <p>ไม่มีรูปสลิป</p>
                )}
              </div>
            </div>

            <div className="verify-actions">
              <button
                className="approve-big"
                onClick={() =>
                  handleStatusUpdate(selectedOrder[0].order_id, "approved")
                }
              >
                อนุมัติคำสั่งซื้อ
              </button>
              <button
                className="reject-big"
                onClick={() =>
                  handleStatusUpdate(selectedOrder[0].order_id, "rejected")
                }
              >
                ปฏิเสธ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopOrders;
