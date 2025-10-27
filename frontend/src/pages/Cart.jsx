import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import "../styles/cart.css";
import { PiShoppingCartSimpleBold } from "react-icons/pi";
import { useNavigate, useLocation } from "react-router-dom";

const Cart = () => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const { mode, productId } = location.state || {};

  const token = localStorage.getItem("token");

  // โหลดตะกร้าปกติ
  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        "http://localhost/worky/public/api/member/cart",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setCart(res.data.data.cart || []);
    } catch (err) {
      console.error(
        "เกิดข้อผิดพลาดในการดึงรถเข็น",
        err.response?.data || err.message
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  // โหลดสินค้าแบบ Buy Now
  const fetchBuyNow = useCallback(
    async (worksheetId) => {
      try {
        setLoading(true);
        const res = await axios.post(
          "http://localhost/worky/public/api/member/cart/buynow",
          { worksheet_id: worksheetId },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setCart(res.data.data.cart || []);
      } catch (err) {
        console.error(
          "เกิดข้อผิดพลาดในการดึง Buy Now",
          err.response?.data || err.message
        );
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  // ลบสินค้าใน cart
  const handleRemove = async (worksheet_id) => {
    try {
      await axios.delete(
        `http://localhost/worky/public/api/member/cart/${worksheet_id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCart(cart.filter((item) => item.worksheet_id !== worksheet_id));
    } catch (err) {
      console.error("ลบไม่สำเร็จ", err);
    }
  };

  const groupCartByShop = () => {
    return cart.reduce((groups, item) => {
      const shop = item.shop_name;
      if (!groups[shop]) groups[shop] = [];
      groups[shop].push(item);
      return groups;
    }, {});
  };

  const getShopTotal = (items) =>
    items.reduce((sum, item) => sum + Number(item.price), 0).toFixed(2);

  // โหลดข้อมูลตาม mode
  useEffect(() => {
    if (mode === "buy-now" && productId) {
      fetchBuyNow(productId);
    } else {
      fetchCart();
    }
  }, [mode, productId, fetchBuyNow, fetchCart]);

  const groupedCart = groupCartByShop();

  return (
    <div className="cart-container">
      <h2>
        {mode === "buy-now" ? "ซื้อทันที" : "รถเข็น"}{" "}
        <PiShoppingCartSimpleBold size={20} />
      </h2>

      {loading ? (
        <p>กำลังโหลด...</p>
      ) : cart.length === 0 ? (
        <p>ยังไม่มีรายการ</p>
      ) : (
        <div className="cart-content">
          {mode === "buy-now" ? (
            // ---------- Buy Now Mode ----------
            <div className="shop-box">
              <div className="shop-items">
                {cart.map((item) => (
                  <div key={item.worksheet_id} className="cart-item">
                    {item.preview_image ? (
                      <img
                        src={`http://localhost/worky/public/uploads/worksheets/${item.preview_image}`}
                        alt="Preview"
                        className="preview-img"
                      />
                    ) : (
                      <div className="no-image">ไม่มีรูปตัวอย่าง</div>
                    )}
                    <div className="item-info">
                      <strong>{item.worksheet_name}</strong>
                      <div>
                        ร้านค้า <b>{item.shop_name}</b>
                      </div>
                    </div>
                    <div className="item-price">
                      {Number(item.price).toFixed(2)}฿
                    </div>
                  </div>
                ))}
              </div>

              <div className="shop-summary">
                <div className="payment-option">
                  <strong>Payment Method</strong>
                  <div>
                    <input type="radio" checked readOnly /> Promptpay (QRCode)
                  </div>
                </div>
                <div className="shop-total">
                  <strong>ราคา:</strong>
                  <span>{getShopTotal(cart)}฿</span>
                </div>
                <button
                  className="checkout-btn"
                  onClick={() =>
                    navigate("/checkout", {
                      state: {
                        mode: "buy-now",
                        worksheetData: cart[0],
                      },
                    })
                  }
                >
                  สั่งซื้อ
                </button>
              </div>
            </div>
          ) : (
            // ---------- Cart Mode ----------
            Object.entries(groupedCart).map(([shopName, items]) => (
              <div key={shopName} className="shop-box">
                <div className="shop-items">
                  {items.map((item) => (
                    <div key={item.worksheet_id} className="cart-item">
                      <button
                        onClick={() => handleRemove(item.worksheet_id)}
                        className="remove-btn"
                      >
                        ×
                      </button>

                      <img
                        src={`http://localhost/worky/public/uploads/worksheets/${item.preview_image}`}
                        alt="Preview"
                        className="preview-img"
                      />

                      <div className="item-info">
                        <strong>{item.worksheet_name}</strong>
                        <div>
                          ร้านค้า: <b>{item.shop_name}</b>
                        </div>
                      </div>

                      <div className="item-price">
                        {Number(item.price).toFixed(2)}฿
                      </div>
                    </div>
                  ))}
                </div>

                <div className="shop-summary">
                  <div className="payment-option">
                    <strong>Payment Method</strong>
                    <div>
                      <input type="radio" checked readOnly /> Promptpay (QRCode)
                    </div>
                  </div>

                  <div className="shop-total">
                    <strong>ราคา:</strong>
                    <span>{getShopTotal(items)}฿</span>
                  </div>

                  <button
                    className="checkout-btn"
                    onClick={() =>
                      navigate("/checkout", {
                        state: {
                          mode: "cart",
                          cart_items: items,
                        },
                      })
                    }
                  >
                    สั่งซื้อ
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Cart;
