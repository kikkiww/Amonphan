import "../styles/Worksheet.css";
import { useNavigate } from "react-router-dom";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import { useState, useEffect } from "react";
import axios from "axios";

export default function Worksheet({ id, title, price, image }) {
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(false);
  const token = localStorage.getItem("token");

  // ✅ ตรวจสอบว่ามีอยู่ในรายการโปรดหรือไม่
  useEffect(() => {
    const fetchFavorites = async () => {
      if (!token) return;

      try {
        const res = await axios.get(
          "http://localhost/worky/public/api/member/favorite",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const favoriteList =
          res.data?.data?.favorites || res.data?.favorites || [];
        const isFav = favoriteList.some((fav) => fav.worksheet_id === id);
        setIsFavorite(isFav);
      } catch (error) {
        console.error("โหลดรายการโปรดไม่สำเร็จ:", error.message);
      }
    };

    fetchFavorites();
  }, [id, token]);

  // ✅ Toggle เพิ่ม/ลบรายการโปรด
  const handleFavorite = async (e) => {
    e.stopPropagation(); // กันไม่ให้คลิกไปหน้า detail

    if (!token) {
      alert("กรุณาเข้าสู่ระบบก่อนเพิ่มรายการโปรด");
      navigate("/signin");
      return;
    }

    try {
      if (isFavorite) {
        //  ลบออกจากรายการโปรด
        await axios.delete(
          `http://localhost/worky/public/api/member/favorite/${id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setIsFavorite(false);
      } else {
        // เพิ่มเข้าในรายการโปรด
        await axios.post(
          "http://localhost/worky/public/api/member/favorite/add",
          { worksheet_id: id },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setIsFavorite(true);
      }
    } catch (err) {
      console.error("Favorite toggle error:", err.message);
    }
  };

  const handleClick = () => {
    navigate(`/worksheet/${id}`);
  };

  return (
    <div className="card" onClick={handleClick}>
      <img src={image} alt={`Preview of ${title}`} />
      <div className="card-body">
        <h3>{title}</h3>
        <p>{price.toLocaleString()} บาท</p>

        <div className="favorite-icon" onClick={handleFavorite}>
          {isFavorite ? (
            <FaHeart className="heart active" />
          ) : (
            <FaRegHeart className="heart" />
          )}
        </div>
      </div>
    </div>
  );
}
