// import { useEffect, useState, useCallback } from "react";
// import "../styles/PaymentHistory.css";
// import UserSidebar from "../components/UserSidebar";

// export default function PaymentHistory() {
//   const [orders, setOrders] = useState([]);
//   const [user, setUser] = useState(null);
//   const [downloadCounts, setDownloadCounts] = useState({});
//   const [isLoaded, setIsLoaded] = useState(false);
//   const email = localStorage.getItem("email");
//   const token = localStorage.getItem("token");

//   const fetchDownloadCount = useCallback(
//     async (worksheet_id) => {
//       try {
//         const res = await fetch(
//           `http://localhost/worky/public/api/member/download-info/${worksheet_id}/${email}`,
//           { headers: { Authorization: `Bearer ${token}` } }
//         );

//         if (!res.ok) {
//           throw new Error("Failed to fetch download info");
//         }

//         const data = await res.json();

//         if (
//           data.status === "success" &&
//           data.remaining_downloads !== undefined
//         ) {
//           setDownloadCounts((prev) => ({
//             ...prev,
//             [worksheet_id]: data.remaining_downloads,
//           }));
//         }
//       } catch (err) {
//         console.error(
//           `โหลดจำนวนดาวน์โหลดของ Worksheet ${worksheet_id} ล้มเหลว`,
//           err
//         );

//         setDownloadCounts((prev) => ({
//           ...prev,
//           [worksheet_id]: 0,
//         }));
//       }
//     },
//     [email, token]
//   );

//   useEffect(() => {
//     if (!email) return;

//     fetch(`http://localhost/worky/public/api/member/orders/history/${email}`, {
//       headers: { Authorization: `Bearer ${token}` },
//     })
//       .then((res) => res.json())
//       .then((data) => {
//         setOrders(data.orders || []);

//         const allFetches = [];

//         data.orders?.forEach((order) => {
//           order.items?.forEach((item) => {
//             allFetches.push(fetchDownloadCount(item.worksheet_id));
//           });
//         });

//         Promise.all(allFetches).then(() => setIsLoaded(true));
//       })
//       .catch((err) => console.error("โหลดประวัติคำสั่งซื้อล้มเหลว", err));

//     fetch(`http://localhost/worky/public/api/member/profile/${email}`, {
//       headers: { Authorization: `Bearer ${token}` },
//     })
//       .then((res) => res.json())
//       .then((data) => setUser(data.data))
//       .catch((err) => console.error("โหลดโปรไฟล์ล้มเหลว", err));
//   }, [email, token, fetchDownloadCount]);
//   const handleDownload = async (item) => {
//     try {
//       const res = await fetch(
//         `http://localhost/worky/public/api/member/download/${item.worksheet_id}/${email}`,
//         { headers: { Authorization: `Bearer ${token}` } }
//       );

//       if (!res.ok) {
//         const err = await res.json();
//         alert(err.message || "ไม่สามารถดาวน์โหลดได้");
//         return;
//       }

//       const remainHeader = res.headers.get("X-Remaining-Downloads");
//       const remaining = remainHeader ? parseInt(remainHeader) : null;

//       const blob = await res.blob();
//       const url = window.URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = url;
//       a.download = `${item.worksheet_name}.pdf`;
//       a.click();
//       window.URL.revokeObjectURL(url);

//       if (remaining !== null && !isNaN(remaining)) {
//         setDownloadCounts((prev) => ({
//           ...prev,
//           [item.worksheet_id]: remaining,
//         }));
//       } else {
//         fetchDownloadCount(item.worksheet_id);
//       }
//     } catch (error) {
//       console.error("Download error:", error);
//       alert("เกิดข้อผิดพลาดในการดาวน์โหลด");
//     }
//   };

//   return (
//     <div className="ph-layout">
//       <UserSidebar user={user} />
//       <div className="ph-container">
//         <h4 className="ph-title">ประวัติการสั่งซื้อ</h4>

//         {!isLoaded ? (
//           <p className="ph-empty">กำลังโหลดข้อมูล...</p>
//         ) : orders.length === 0 ? (
//           <p className="ph-empty">ยังไม่มีประวัติการสั่งซื้อ</p>
//         ) : (
//           <div className="ph-list">
//             {orders.map((order) =>
//               order.items.map((item) => {
//                 const remaining = downloadCounts[item.worksheet_id];

//                 const isDisabled = remaining !== undefined && remaining <= 0;

//                 return (
//                   <div key={item.worksheet_id} className="ph-card">
//                     <div className="ph-left">
//                       <img
//                         src={`http://localhost/worky/public/uploads/worksheets/${item.preview_image}`}
//                         alt={item.worksheet_name}
//                         className="ph-img"
//                       />
//                       <div className="ph-info">
//                         <h5 className="ph-name">{item.worksheet_name}</h5>
//                         <p className="ph-store">
//                           ร้านค้า: {order.shop?.shop_name || "-"}
//                         </p>
//                         <p className="ph-remaining">
//                           {remaining !== undefined ? (
//                             <>
//                               ดาวน์โหลดได้อีก <strong>{remaining}</strong>
//                             </>
//                           ) : (
//                             "กำลังตรวจสอบจำนวนดาวน์โหลด..."
//                           )}
//                         </p>
//                       </div>
//                     </div>

//                     <div className="ph-right">
//                       <button
//                         className={`ph-download-btn ${
//                           isDisabled ? "disabled" : ""
//                         }`}
//                         onClick={() => !isDisabled && handleDownload(item)}
//                         disabled={isDisabled}
//                       >
//                         {isDisabled ? "ครบแล้ว" : " Download"}
//                       </button>
//                     </div>
//                   </div>
//                 );
//               })
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
import { useEffect, useState, useCallback } from "react";
import Swal from "sweetalert2";
import "../styles/PaymentHistory.css";
import UserSidebar from "../components/UserSidebar";

export default function PaymentHistory() {
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null);
  const [downloadCounts, setDownloadCounts] = useState({});
  const [isLoaded, setIsLoaded] = useState(false);
  const email = localStorage.getItem("email");
  const token = localStorage.getItem("token");

  const fetchDownloadCount = useCallback(
    async (worksheet_id) => {
      try {
        const res = await fetch(
          `http://localhost/worky/public/api/member/download-info/${worksheet_id}/${email}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const data = await res.json();
        if (
          data.status === "success" &&
          data.remaining_downloads !== undefined
        ) {
          setDownloadCounts((prev) => ({
            ...prev,
            [worksheet_id]: data.remaining_downloads,
          }));
        }
      } catch {
        setDownloadCounts((prev) => ({ ...prev, [worksheet_id]: 0 }));
      }
    },
    [email, token]
  );

  useEffect(() => {
    if (!email) return;

    fetch(`http://localhost/worky/public/api/member/orders/history/${email}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setOrders(data.orders || []);
        const allFetches = [];
        data.orders?.forEach((order) =>
          order.items?.forEach((item) =>
            allFetches.push(fetchDownloadCount(item.worksheet_id))
          )
        );
        Promise.all(allFetches).then(() => setIsLoaded(true));
      });

    fetch(`http://localhost/worky/public/api/member/profile/${email}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setUser(data.data));
  }, [email, token, fetchDownloadCount]);

  // ✅ แสดงรายละเอียดสินค้า (Modal)
  const handleViewDetail = (order, item) => {
    const remaining = downloadCounts[item.worksheet_id] ?? "กำลังโหลด...";

    Swal.fire({
      title: "รายละเอียดคำสั่งซื้อ",
      html: `
      <div class="ph-detail-modal">
        <div class="ph-detail-header">
          <p><b>เลขที่ใบเสร็จ:</b> ${order.order_id}</p>
          <p><b>วันที่สั่งซื้อ:</b> ${new Date(
            order.order_at
          ).toLocaleDateString("th-TH", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })}</p>
        </div>

        <div class="ph-detail-body">
          <img src="http://localhost/worky/public/uploads/worksheets/${
            item.preview_image
          }" 
            alt="${item.worksheet_name}" class="ph-detail-img"/>

          <h3>${item.worksheet_name}</h3>
          <p><b>ร้านค้า:</b> ${order.shop?.shop_name || "-"}</p>
          <p><b>ยอดชำระ:</b> ${order.total} บาท</p>
          <p><b>วิธีชำระเงิน:</b> ${
            order.promptpay_id ? "PromptPay (QR Code)" : "-"
          }</p>
          <p><b>ดาวน์โหลดได้อีก:</b> ${remaining}</p>
        </div>
      </div>
      `,
      showCancelButton: true,
      confirmButtonText: "ปิด",
      cancelButtonText: "ดาวน์โหลดอีกครั้ง",
      confirmButtonColor: "#4CAF50",
      cancelButtonColor: "#2E7D32",
      preConfirm: () => {},
    }).then((res) => {
      if (res.dismiss === Swal.DismissReason.cancel && remaining > 0) {
        handleDownload(item);
      }
    });
  };

  // ✅ ฟังก์ชันดาวน์โหลด
  const handleDownload = async (item) => {
    try {
      const res = await fetch(
        `http://localhost/worky/public/api/member/download/${item.worksheet_id}/${email}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!res.ok) {
        const err = await res.json();
        Swal.fire("ไม่สามารถดาวน์โหลดได้", err.message, "error");
        return;
      }

      const remainHeader = res.headers.get("X-Remaining-Downloads");
      const remaining = remainHeader ? parseInt(remainHeader) : null;
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${item.worksheet_name}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);

      if (remaining !== null && !isNaN(remaining)) {
        setDownloadCounts((prev) => ({
          ...prev,
          [item.worksheet_id]: remaining,
        }));
      } else {
        fetchDownloadCount(item.worksheet_id);
      }
    } catch {
      Swal.fire("เกิดข้อผิดพลาด", "ไม่สามารถดาวน์โหลดได้", "error");
    }
  };

  return (
    <div className="ph-layout">
      <UserSidebar user={user} />
      <div className="ph-container">
        <h4 className="ph-title">ประวัติการสั่งซื้อ</h4>

        {!isLoaded ? (
          <p className="ph-empty">กำลังโหลดข้อมูล...</p>
        ) : orders.length === 0 ? (
          <p className="ph-empty">ยังไม่มีประวัติการสั่งซื้อ</p>
        ) : (
          <div className="ph-list">
            {orders.map((order) =>
              order.items.map((item) => {
                const remaining = downloadCounts[item.worksheet_id];
                const isDisabled = remaining !== undefined && remaining <= 0;

                return (
                  <div
                    key={item.worksheet_id}
                    className="ph-card"
                    onClick={() => handleViewDetail(order, item)}
                  >
                    <div className="ph-left">
                      <img
                        src={`http://localhost/worky/public/uploads/worksheets/${item.preview_image}`}
                        alt={item.worksheet_name}
                        className="ph-img"
                      />
                      <div className="ph-info">
                        <h5 className="ph-name">{item.worksheet_name}</h5>
                        <p className="ph-store">
                          ร้านค้า: {order.shop?.shop_name || "-"}
                        </p>
                        <p className="ph-remaining">
                          ดาวน์โหลดได้อีก <strong>{remaining ?? "..."}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="ph-right">
                      <button
                        className={`ph-download-btn ${
                          isDisabled ? "disabled" : ""
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          !isDisabled && handleDownload(item);
                        }}
                        disabled={isDisabled}
                      >
                        {isDisabled ? "ไม่สามารถดาวน์โหลดได้อีก" : "Download"}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
