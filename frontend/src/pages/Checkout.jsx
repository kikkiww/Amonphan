import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/Checkout.css";

const Checkout = () => {
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [orderType, setOrderType] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();

  //  รับค่าที่ถูกส่งมาจาก Cart.jsx
  const { mode, worksheetData, worksheet_id, cart_items } =
    location.state || {};

  // ฟังก์ชัน normalize item
  const normalizeItem = (item) => {
    const name =
      item.worksheet_name || item.product_name || "ไม่ทราบชื่อสินค้า";
    const price = parseFloat(item.price || item.product_price || 0);
    return {
      id: item.worksheet_id || item.product_id || null,
      cart_id: item.cart_id || null,
      name: name,
      worksheet_name: name,
      shop_name: item.shop_name || "",
      detail: item.product_detail || item.worksheet_detail || "",
      price: price,
      quantity: parseInt(item.quantity || 1),
    };
  };

  // โหลดข้อมูล
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const token = localStorage.getItem("token");
      const email = localStorage.getItem("email");

      if (!token || !email) {
        setLoading(false);
        return;
      }

      try {
        // โหลดข้อมูล user
        const userRes = await fetch(
          `http://localhost/worky/public/api/member/profile/${email}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const userData = await userRes.json();
        setUser(userData.data || {});

        if (mode === "buy-now" && (worksheetData || worksheet_id)) {
          // Buy Now
          setOrderType("buynow");
          let itemInfo = null;

          if (worksheetData) {
            itemInfo = normalizeItem(worksheetData);
          } else if (worksheet_id) {
            const res = await fetch(
              `http://localhost/worky/public/api/home/work/${worksheet_id}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            const data = await res.json();
            itemInfo = normalizeItem(data.data || data);
          }

          if (itemInfo) {
            setItems([itemInfo]);
            setTotal(itemInfo.price * itemInfo.quantity);
          }
        } else if (mode === "cart" && cart_items) {
          // Cart Mode (เฉพาะร้านเดียวที่เลือกจาก Cart.jsx)
          setOrderType("cart");
          const normalized = cart_items.map(normalizeItem);
          const sum = normalized.reduce(
            (acc, curr) => acc + curr.price * curr.quantity,
            0
          );
          setItems(normalized);
          setTotal(sum);
        }
      } catch (error) {
        console.error("Load checkout data error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [mode, worksheetData, worksheet_id, cart_items]);

  // กดสั่งซื้อ
  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");

    try {
      let url = "http://localhost/worky/public/api/checkout";
      let body = {};

      if (orderType === "buynow") {
        const item = items[0];
        body = {
          member_email: email,
          worksheet_id: item.id,
        };
      } else {
        body = {
          member_email: email,
          cart_items: items.map((x) => x.cart_id),
        };
      }

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const text = await res.text();
      let data;

      try {
        data = JSON.parse(text);
        console.log("Parsed Checkout Response:", data);
      } catch (err) {
        console.error("JSON parse error:", err);
        alert("Response ไม่ใช่ JSON: " + text);
        return;
      }

      if (res.ok && data.status === "success") {
        navigate("/payment", { state: { order: data.orders[0] } });
      } else {
        alert("เกิดข้อผิดพลาด: " + (data.message || "ไม่ทราบสาเหตุ"));
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("เกิดข้อผิดพลาดในการชำระเงิน");
    }
  };

  if (loading) return <div className="checkout-container">กำลังโหลด...</div>;

  return (
    <div className="checkoutPage-container">
      <div className="checkoutPage-form">
        <h2>รายละเอียดการชำระเงิน</h2>
        <form onSubmit={handleSubmit}>
          <div className="checkoutPage-row">
            <div className="checkoutPage-group">
              <label>ชื่อ *</label>
              <input type="text" value={user?.firstname || ""} readOnly />
            </div>
            <div className="checkoutPage-group">
              <label>นามสกุล *</label>
              <input type="text" value={user?.lastname || ""} readOnly />
            </div>
          </div>
          <div className="checkoutPage-row">
            <div className="checkoutPage-group">
              <label>เบอร์โทรศัพท์ *</label>
              <input type="text" value={user?.phone || ""} readOnly />
            </div>
            <div className="checkoutPage-group">
              <label>Email *</label>
              <input type="email" value={user?.email || ""} readOnly />
            </div>
          </div>
        </form>
      </div>

      <div className="checkoutPage-summary">
        <h3>สรุปรายการสั่งซื้อ</h3>
        {items.length === 0 ? (
          <p>ไม่มีสินค้า</p>
        ) : (
          items.map((item, i) => (
            <div className="checkoutPage-item" key={i}>
              <div>
                <strong>{item.worksheet_name}</strong>
                <p>{item.detail}</p>
              </div>
              <span className="checkoutPage-price">
                {(item.price * item.quantity).toFixed(2)}฿
              </span>
            </div>
          ))
        )}

        {items.length > 0 && (
          <>
            <hr />
            <div className="checkoutPage-total">
              <strong>ราคา:</strong>
              <span>{total.toFixed(2)}฿</span>
            </div>
            <button onClick={handleSubmit} className="checkoutPage-btn">
              ชำระเงิน
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Checkout;
