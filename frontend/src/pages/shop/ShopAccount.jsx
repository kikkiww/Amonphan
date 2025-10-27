// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import "../../styles/ShopAccount.css";
// import Shopsideber from "../../components/shop/Shopsideber";
// // import { useShop } from "../../context/Shopcontext";

// const ShopAccount = () => {
//   const [shop, setShop] = useState(null);
//   const token = localStorage.getItem("token");
//   const member_email = localStorage.getItem("member_email");
//   const [shop_name, setShop_name] = useState("");
//   const [bank_name, setBank_name] = useState("");
//   const [account_number, setAccount_number] = useState("");
//   const [account_name, setAccount_name] = useState("");
//   const [message, setMessage] = useState("");
//   const [showPopup, setShowPopup] = useState(false);
//   //   const { shopData } = useShop();

//   useEffect(() => {
//     const fetchShopData = async () => {
//       try {
//         const res = await axios.get(
//           `http://localhost/worky/public/api/member/my-shop`,
//           {
//             params: { member_email },
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );

//         const shopData = res.data.shop || res.data.data?.shop;

//         setShop(shopData);
//         setShop_name(shopData.shop_name);
//         setBank_name(shopData.bank_name);
//         setAccount_number(shopData.account_number);
//         setAccount_name(shopData.account_name);
//       } catch (error) {
//         console.error("ไม่สามารถโหลดข้อมูลร้านค้าได้", error);
//       }
//     };

//     fetchShopData();
//   }, [member_email, token]);

//   const handleUpdate = async () => {
//     try {
//       const res = await fetch(
//         `http://localhost/worky/public/api/member/shop-account/${member_email}`,
//         {
//           method: "PUT",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//           body: JSON.stringify({
//             member_email,
//             shop_name,
//             bank_name,
//             account_number,
//             account_name,
//           }),
//         }
//       );

//       const data = await res.json();

//       if (res.ok) {
//         setMessage("อัปเดตข้อมูลสำเร็จ");
//       } else {
//         setMessage(data.error || "อัปเดตไม่สำเร็จ");
//       }
//       setShowPopup(true);
//     } catch (err) {
//       console.error("เกิดข้อผิดพลาดในการอัปเดต", err);
//       setMessage("เกิดข้อผิดพลาด กรุณาลองใหม่");
//       setShowPopup(true);
//     }
//   };
//   const closePopup = () => {
//     setShowPopup(false);
//     setMessage("");
//   };

//   if (!shop) return <p>กำลังโหลดข้อมูล...</p>;

//   return (
//     <div className="shop-account">
//       <Shopsideber shopName={shop.shop_name} />
//       <div className="account-page" style={{ paddingTop: "80px", flexGrow: 1 }}>
//         <h4 style={{ color: "black" }}>บัญชีร้านค้า</h4>

//         <form className="account-form" onSubmit={(e) => e.preventDefault()}>
//           <div className="form-grop">
//             <label>อีเมลสมาชิก *</label>
//             <input type="email" value={shop.member_email} disabled />
//           </div>
//           <div className="form-rom">
//             <div>
//               <label>ชื่อร้าน *</label>
//               <input
//                 type="text"
//                 value={shop_name}
//                 onChange={(e) => setShop_name(e.target.value)}
//               />
//             </div>
//           </div>

//           <div className="form-rom">
//             <div>
//               <label>ชื่อบัญชี *</label>
//               <input
//                 type="text"
//                 value={account_name}
//                 onChange={(e) => setAccount_name(e.target.value)}
//               />
//             </div>
//           </div>
//           <div className="form-rom">
//             <div>
//               <label>เลขบัญชี *</label>
//               <input
//                 type="text"
//                 value={account_number}
//                 onChange={(e) => setAccount_number(e.target.value)}
//               />
//             </div>
//           </div>
//           <button className="update-btn" type="button" onClick={handleUpdate}>
//             อัปเดต
//           </button>

//           {showPopup && (
//             <div className="popup-overlay">
//               <div className="popup-content">
//                 <p>{message}</p>
//                 <button onClick={closePopup}>ปิด</button>
//               </div>
//             </div>
//           )}
//         </form>
//       </div>
//     </div>
//   );
// };
// export default ShopAccount;
import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import "../../styles/ShopAccount.css";
import Shopsideber from "../../components/shop/Shopsideber";

const ShopAccount = () => {
  const [shop, setShop] = useState(null);
  const token = localStorage.getItem("token");
  const member_email = localStorage.getItem("member_email");

  const [shop_name, setShop_name] = useState("");
  const [account_name, setAccount_name] = useState("");
  const [account_number, setAccount_number] = useState("");

  // โหลดข้อมูลร้าน
  useEffect(() => {
    const fetchShopData = async () => {
      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/member/my-shop`,
          {
            params: { member_email },
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const shopData = res.data.shop || res.data.data?.shop;
        setShop(shopData);
        setShop_name(shopData.shop_name || "");
        setAccount_name(shopData.account_name || "");
        setAccount_number(shopData.account_number || "");
      } catch (error) {
        console.error("ไม่สามารถโหลดข้อมูลร้านค้าได้", error);
        Swal.fire("เกิดข้อผิดพลาด", "โหลดข้อมูลร้านค้าไม่สำเร็จ", "error");
      }
    };

    fetchShopData();
  }, [member_email, token]);

  // ✅ ฟังก์ชันอัปเดตข้อมูลร้าน
  const handleUpdate = async () => {
    if (!shop_name || !account_name || !account_number) {
      Swal.fire("กรุณากรอกข้อมูลให้ครบ", "", "warning");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost/worky/public/api/shop/shop-account/${member_email}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            shop_name,
            account_name,
            account_number,
          }),
        }
      );

      const data = await res.json().catch(() => ({}));

      // ✅ ตรวจ success จาก response จริง
      if (res.ok && data.success === true) {
        const message = data?.data?.message || "อัปเดตข้อมูลสำเร็จ!";
        Swal.fire({
          title: "สำเร็จ!",
          text: message,
          icon: "success",
          confirmButtonColor: "#2e7d32",
        });
      } else {
        const message =
          data?.data?.message ||
          data?.message ||
          "อัปเดตไม่สำเร็จ กรุณาลองใหม่";
        Swal.fire({
          title: "อัปเดตไม่สำเร็จ",
          text: message,
          icon: "error",
        });
      }
    } catch (err) {
      console.error("เกิดข้อผิดพลาดในการอัปเดต", err);
      Swal.fire({
        title: "เกิดข้อผิดพลาด",
        text: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้",
        icon: "error",
      });
    }
  };

  if (!shop) return <p style={{ padding: "100px" }}>กำลังโหลดข้อมูล...</p>;

  return (
    <div className="shop-account">
      <Shopsideber shopName={shop.shop_name} />
      <div className="account-page" style={{ paddingTop: "80px", flexGrow: 1 }}>
        <h4 style={{ color: "black", marginBottom: "20px" }}>บัญชีร้านค้า</h4>

        <form className="account-form" onSubmit={(e) => e.preventDefault()}>
          <div className="form-group">
            <label>อีเมลสมาชิก *</label>
            <input type="email" value={shop.member_email} disabled />
          </div>

          <div className="form-group">
            <label>ชื่อร้าน *</label>
            <input
              type="text"
              value={shop_name}
              onChange={(e) => setShop_name(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>ชื่อบัญชี *</label>
            <input
              type="text"
              value={account_name}
              onChange={(e) => setAccount_name(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>เลขบัญชี *</label>
            <input
              type="text"
              value={account_number}
              onChange={(e) => setAccount_number(e.target.value)}
            />
          </div>

          <button
            className="update-btn"
            type="button"
            onClick={handleUpdate}
            style={{ marginTop: "20px" }}
          >
            บันทึกการเปลี่ยนแปลง
          </button>
        </form>
      </div>
    </div>
  );
};

export default ShopAccount;
