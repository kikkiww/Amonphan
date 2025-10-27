import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/Favorites.css";
import { FaRegHeart } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [showOverlay, setShowOverlay] = useState(false);
  const navigate = useNavigate();

  const fetchFavorites = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost/worky/public/api/member/favorite",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setFavorites(res.data.data.favorites || []);
    } catch (err) {
      console.error(
        "เกิดข้อผิดพลาดในการดึงรายการโปรด",
        err.response?.data || err.message
      );
    }
  };

  const handleRemove = async (worksheet_id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `http://localhost/worky/public/api/member/favorite/${worksheet_id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setFavorites(
        favorites.filter((item) => item.worksheet_id !== worksheet_id)
      );
    } catch (err) {
      console.error("ลบไม่สำเร็จ", err);
    }
  };

  const handleAddToCart = async (worksheet_id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "http://localhost/worky/public/api/member/cart/add",
        { worksheet_id },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setShowOverlay(true);
    } catch (err) {
      console.error("เพิ่มรถเข็นไม่สำเร็จ", err);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  return (
    <div className="favorite-container">
      <h2>
        รายการโปรดของคุณ <FaRegHeart size={20} />
      </h2>
      {favorites.length === 0 ? (
        <p>ยังไม่มีรายการโปรด</p>
      ) : (
        favorites.map((item) => (
          <div key={item.worksheet_id} className="favorite-item">
            <button
              onClick={() => handleRemove(item.worksheet_id)}
              className="remove-btn"
            >
              ×
            </button>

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
                Store: <b>{item.shop_name}</b>
              </div>
            </div>

            <div className="fa-item-price">
              {Number(item.price).toFixed(2)}฿
            </div>

            <button
              onClick={() => handleAddToCart(item.worksheet_id)}
              className="add-cart-btn"
            >
              เพิ่มลงรถเข็น
            </button>
          </div>
        ))
      )}
      {showOverlay && (
        <div className="overlay">
          <div className="overlay-box">
            <p>เพิ่มลงรถเข็นแล้ว</p>
            <div className="overlay-buttons">
              <button onClick={() => setShowOverlay(false)}>ปิด</button>
              <button onClick={() => navigate("/cart")}>ดูรถเข็น</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Favorites;
