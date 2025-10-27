// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import AdminSidebar from "../../components/admin/SideberAd";
// import "../../styles/admin/AdminOrders.css";

// const AdminOrders = () => {
//   const [orders, setOrders] = useState([]);
//   const [selectedOrder, setSelectedOrder] = useState(null);
//   const [modalOpen, setModalOpen] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const token = localStorage.getItem("token");

//   // ✅ โหลดคำสั่งซื้อรอตรวจสอบ
//   useEffect(() => {
//     const fetchOrders = async () => {
//       try {
//         const res = await axios.get(
//           "http://localhost/worky/public/api/admin/orders/pending",
//           { headers: { Authorization: `Bearer ${token}` } }
//         );
//         setOrders(res.data.data || []);
//       } catch (err) {
//         console.error("โหลดคำสั่งซื้อไม่สำเร็จ:", err);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchOrders();
//   }, [token]);

//   // ✅ เปิด Modal รายละเอียดคำสั่งซื้อ
//   const handleViewDetails = async (id) => {
//     setModalOpen(true);
//     setSelectedOrder(null);
//     try {
//       const res = await axios.get(
//         `http://localhost/worky/public/api/admin/order/${id}`,
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setSelectedOrder(res.data.data || []);
//     } catch (err) {
//       console.error("โหลดรายละเอียดคำสั่งซื้อไม่สำเร็จ:", err);
//     }
//   };

//   // ✅ อัปเดตสถานะคำสั่งซื้อ
//   const handleStatusUpdate = async (order_id, status) => {
//     if (
//       !window.confirm(
//         `ยืนยันการ${
//           status === "approved" ? "อนุมัติ" : "ปฏิเสธ"
//         }คำสั่งซื้อนี้หรือไม่?`
//       )
//     )
//       return;
//     try {
//       await axios.post(
//         `http://localhost/worky/public/api/admin/order/${order_id}/status`,
//         { status },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       alert(
//         status === "approved"
//           ? " อนุมัติคำสั่งซื้อแล้ว"
//           : " ปฏิเสธคำสั่งซื้อแล้ว"
//       );
//       setModalOpen(false);
//       const res = await axios.get(
//         "http://localhost/worky/public/api/admin/orders/pending",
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
//       <AdminSidebar />

//       <div className="shop-page">
//         <div className="header-actions">
//           <h4>คำสั่งซื้อทั้งหมดของ Worky Official</h4>
//         </div>

//         {orders.length > 0 ? (
//           <table className="orders-table">
//             <thead>
//               <tr>
//                 <th>วันเวลาที่สั่งซื้อ</th>
//                 <th>รหัสคำสั่งซื้อ</th>
//                 <th>สถานะ</th>
//                 {/* <th>สลิป</th> */}
//                 <th>ตรวจสอบ</th>
//               </tr>
//             </thead>
//             <tbody>
//               {orders.map((o, i) => (
//                 <tr key={i}>
//                   <td>
//                     {new Date(o.order_at)
//                       .toLocaleString("th-TH", {
//                         dateStyle: "short",
//                         timeStyle: "short",
//                       })
//                       .replace(",", "")}
//                   </td>
//                   <td className="order-id">{o.order_id}</td>
//                   <td>
//                     <span
//                       className={`status-badge ${
//                         o.receipt_status || "pending"
//                       }`}
//                     >
//                       {o.receipt_status === "approved"
//                         ? "ยืนยันแล้ว"
//                         : o.receipt_status === "rejected"
//                         ? "ยกเลิก"
//                         : "รอตรวจสอบ"}
//                     </span>
//                   </td>
//                   {/* <td>
//                     {o.slip_image ? (
//                       <button
//                         className="slip-btn"
//                         onClick={() =>
//                           window.open(
//                             `http://localhost/worky/public/uploads/slips/${o.slip_image}`,
//                             "_blank"
//                           )
//                         }
//                       >
//                         ดูสลิป
//                       </button>
//                     ) : (
//                       "-"
//                     )}
//                   </td> */}
//                   <td>
//                     <button
//                       className="approve-btn"
//                       onClick={() => handleViewDetails(o.order_id)}
//                     >
//                       ตรวจสอบ
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         ) : (
//           <div className="empty">
//             <p>ยังไม่มีคำสั่งซื้อรอตรวจสอบ</p>
//           </div>
//         )}
//       </div>

//       {/* ✅ Modal รายละเอียดคำสั่งซื้อ */}
//       {modalOpen && selectedOrder && (
//         <div className="modern-overlay" onClick={() => setModalOpen(false)}>
//           <div
//             className="modern-modal order-verify-modal"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <button
//               className="close-modern"
//               onClick={() => setModalOpen(false)}
//             >
//               ✕
//             </button>

//             <h2 className="modal-title">
//               รายละเอียดคำสั่งซื้อ #{selectedOrder[0].order_id}
//             </h2>

//             <div className="order-content">
//               {/* ฝั่งซ้าย */}
//               <div className="order-left">
//                 <div className="order-info-card">
//                   <h3>ข้อมูลผู้สั่งซื้อ</h3>
//                   <div className="info-grid">
//                     <p>
//                       <strong>ชื่อ:</strong> {selectedOrder[0].firstname}{" "}
//                       {selectedOrder[0].lastname}
//                     </p>
//                     <p>
//                       <strong>เบอร์โทร:</strong> {selectedOrder[0].phone}
//                     </p>
//                     <p>
//                       <strong>อีเมล:</strong> {selectedOrder[0].member_email}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="product-section">
//                   <h3>รายการสินค้า</h3>
//                   <div className="product-list compact">
//                     {selectedOrder.map((item, i) => (
//                       <div key={i} className="product-item">
//                         <div className="product-thumb-wrapper">
//                           <img
//                             src={`http://localhost/worky/public/uploads/worksheets/${item.preview_image}`}
//                             alt={item.worksheet_name}
//                             className="product-thumb"
//                           />
//                         </div>
//                         <div className="product-detail">
//                           <p className="product-name">{item.worksheet_name}</p>
//                           <p className="product-price">
//                             {parseFloat(item.worksheet_price).toFixed(2)} บาท
//                           </p>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>

//                 <div className="summary-section">
//                   <p className="total-label">ยอดชำระสุทธิ</p>
//                   <p className="total-amount">
//                     {parseFloat(selectedOrder[0].paid_amount).toFixed(2)} บาท
//                   </p>
//                   <p className="expire-time">
//                     วันที่โอน:{" "}
//                     {new Date(selectedOrder[0].order_at).toLocaleDateString(
//                       "th-TH"
//                     )}{" "}
//                     เวลา:{" "}
//                     {new Date(selectedOrder[0].order_at).toLocaleTimeString(
//                       "th-TH",
//                       { hour: "2-digit", minute: "2-digit" }
//                     )}
//                   </p>
//                 </div>
//               </div>

//               {/* ฝั่งขวา */}
//               <div className="order-right">
//                 <h4>หลักฐานการชำระเงิน</h4>
//                 {selectedOrder[0].slip_image ? (
//                   <img
//                     src={`http://localhost/worky/public/uploads/slips/${selectedOrder[0].slip_image}`}
//                     alt="slip"
//                     className="slip-preview-large"
//                   />
//                 ) : (
//                   <p>ไม่มีรูปสลิป</p>
//                 )}
//               </div>
//             </div>

//             <div className="verify-actions">
//               <button
//                 className="approve-big"
//                 onClick={() =>
//                   handleStatusUpdate(selectedOrder[0].order_id, "approved")
//                 }
//               >
//                 อนุมัติคำสั่งซื้อ
//               </button>
//               <button
//                 className="reject-big"
//                 onClick={() =>
//                   handleStatusUpdate(selectedOrder[0].order_id, "rejected")
//                 }
//               >
//                 ปฏิเสธ
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AdminOrders;
import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import AdminSidebar from "../../components/admin/SideberAd";
import "../../styles/admin/AdminOrders.css";

const MySwal = withReactContent(Swal);

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  // โหลดคำสั่งซื้อรอตรวจสอบ
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get(
          "http://localhost/worky/public/api/admin/orders/pending",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setOrders(res.data.data || []);
      } catch (err) {
        console.error("โหลดคำสั่งซื้อไม่สำเร็จ:", err);
        MySwal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด!",
          text: "ไม่สามารถโหลดข้อมูลคำสั่งซื้อได้",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [token]);

  // เปิด Modal รายละเอียดคำสั่งซื้อ
  const handleViewDetails = async (id) => {
    setModalOpen(true);
    setSelectedOrder(null);
    try {
      const res = await axios.get(
        `http://localhost/worky/public/api/admin/order/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSelectedOrder(res.data.data || []);
    } catch (err) {
      console.error("โหลดรายละเอียดคำสั่งซื้อไม่สำเร็จ:", err);
      MySwal.fire({
        icon: "error",
        title: "ไม่สามารถโหลดรายละเอียดคำสั่งซื้อได้",
      });
    }
  };

  //  อัปเดตสถานะคำสั่งซื้อ (พร้อม popup)
  const handleStatusUpdate = async (order_id, status) => {
    const result = await MySwal.fire({
      title: `ยืนยันการ${
        status === "approved" ? "อนุมัติ" : "ปฏิเสธ"
      }คำสั่งซื้อนี้หรือไม่?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: status === "approved" ? "#28a745" : "#e74c3c",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await axios.post(
        `http://localhost/worky/public/api/admin/order/${order_id}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      MySwal.fire({
        icon: status === "approved" ? "success" : "error",
        title:
          status === "approved"
            ? "อนุมัติคำสั่งซื้อเรียบร้อย!"
            : "ปฏิเสธคำสั่งซื้อแล้ว",
        showConfirmButton: false,
        timer: 2000,
      });

      setModalOpen(false);

      const res = await axios.get(
        "http://localhost/worky/public/api/admin/orders/pending",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOrders(res.data.data || []);
    } catch (err) {
      console.error("อัปเดตสถานะล้มเหลว:", err);
      MySwal.fire({
        icon: "error",
        title: "ไม่สามารถอัปเดตสถานะได้",
        text: "โปรดลองอีกครั้งภายหลัง",
      });
    }
  };

  if (loading) return <p className="loading">กำลังโหลดข้อมูล...</p>;

  return (
    <div className="shop-dashboard">
      <AdminSidebar />

      <div className="shop-page">
        <div className="header-actions">
          <h4>คำสั่งซื้อทั้งหมดของ Worky Official</h4>
        </div>

        {orders.length > 0 ? (
          <table className="orders-table">
            <thead>
              <tr>
                <th>วันเวลาที่สั่งซื้อ</th>
                <th>รหัสคำสั่งซื้อ</th>
                <th>สถานะ</th>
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
                  <h3>ข้อมูลผู้สั่งซื้อ</h3>
                  <div className="info-grid">
                    <p>
                      <strong>ชื่อ:</strong> {selectedOrder[0].firstname}{" "}
                      {selectedOrder[0].lastname}
                    </p>
                    <p>
                      <strong>เบอร์โทร:</strong> {selectedOrder[0].phone}
                    </p>
                    <p>
                      <strong>อีเมล:</strong> {selectedOrder[0].member_email}
                    </p>
                  </div>
                </div>

                <div className="product-section">
                  <h3>รายการสินค้า</h3>
                  <div className="product-list compact">
                    {selectedOrder.map((item, i) => (
                      <div key={i} className="product-item">
                        <div className="product-thumb-wrapper">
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
                  <p className="expire-time">
                    วันที่โอน:{" "}
                    {new Date(selectedOrder[0].order_at).toLocaleDateString(
                      "th-TH"
                    )}{" "}
                    เวลา:{" "}
                    {new Date(selectedOrder[0].order_at).toLocaleTimeString(
                      "th-TH",
                      { hour: "2-digit", minute: "2-digit" }
                    )}
                  </p>
                </div>
              </div>

              <div className="order-right">
                <h4>หลักฐานการชำระเงิน</h4>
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

export default AdminOrders;
