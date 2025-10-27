import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "../styles/WorksheetDetail.css";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import PdfPreview from "../components/PdfPreview";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function WorksheetDetail() {
  const { id } = useParams();
  const [worksheet, setWorksheet] = useState(null);
  const [error, setError] = useState(null);
  const [showPdfOverlay, setShowPdfOverlay] = useState(false);
  const [showCartOverlay, setShowCartOverlay] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  const navigate = useNavigate();

  //โหลดข้อมูลใบงาน
  useEffect(() => {
    if (!id) {
      setError("ไม่พบ ID ที่ต้องการดึงข้อมูล");
    } else {
      fetch(`http://localhost/worky/public/api/home/work/${id}`)
        .then((res) => {
          if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
          }
          return res.json();
        })
        .then((data) => {
          setWorksheet(data.data);
        })
        .catch((err) => {
          setError(err.message);
        });
    }
  }, [id]);

  // ตรวจสอบสถานะ favorite เมื่อเปิดหน้า
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || !id) return;

    axios
      .get("http://localhost/worky/public/api/member/favorite", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const favorites = res.data?.data?.favorites || [];
        const found = favorites.some(
          (item) => parseInt(item.worksheet_id) === parseInt(id)
        );
        setIsFavorite(found);
      })
      .catch((err) => console.error(err));
  }, [id]);

  const handleAddToCart = async (worksheet_id) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("กรุณาเข้าสู่ระบบก่อนเพิ่มลงรถเข็น");
      navigate("/signin");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "http://localhost/worky/public/api/member/cart/add",
        { worksheet_id },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setShowCartOverlay(true);
    } catch (err) {
      console.error("เพิ่มรถเข็นไม่สำเร็จ", err);
    }
  };

  //  Toggle เพิ่ม/ลบ รายการโปรด
  const handleToggleFavorite = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("กรุณาเข้าสู่ระบบก่อนเพิ่มรายการโปรด");
      navigate("/signin");
      return;
    }

    try {
      if (isFavorite) {
        await axios.delete(
          `http://localhost/worky/public/api/member/favorite/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setIsFavorite(false);
      } else {
        await axios.post(
          "http://localhost/worky/public/api/member/favorite/add",
          { worksheet_id: id },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setIsFavorite(true);
      }
    } catch (err) {
      console.error("Favorite toggle error:", err);
    }
  };
  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!worksheet) {
    return <div>Loading...</div>;
  }
  return (
    <div className="container">
      <div className="worksheet-detail">
        <div className="sample_files">
          <img
            src={`http://localhost/worky/public/uploads/worksheets/${worksheet.preview_image}`}
            alt={worksheet.worksheet_name + " ตัวอย่าง"}
            onClick={() => setShowPdfOverlay(true)}
            style={{ cursor: "pointer" }}
          />
        </div>

        {showPdfOverlay && (
          <div
            className="overlay-preview"
            onClick={() => setShowPdfOverlay(false)}
          >
            <div
              className="overlay-content"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="close-overlay"
                onClick={() => setShowPdfOverlay(false)}
              >
                ✕
              </button>
              <PdfPreview
                key={worksheet.sample_files}
                url={`http://localhost/worky/public/uploads/worksheets/${worksheet.sample_files}`}
              />
            </div>
          </div>
        )}

        {showCartOverlay && (
          <div
            className="cart-overlay"
            onClick={() => setShowCartOverlay(false)}
          >
            <div className="cart-modal" onClick={(e) => e.stopPropagation()}>
              <p className="cart-message">เพิ่มลงรถเข็น</p>
              <div className="cart-buttons">
                <button
                  className="btn-close"
                  onClick={() => setShowCartOverlay(false)}
                >
                  ปิด
                </button>
                <button className="btn-show" onClick={() => navigate("/cart")}>
                  รถเข็น
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="image-container">
          <img
            src={`http://localhost/worky/public/uploads/worksheets/${worksheet.preview_image}`}
            alt={worksheet.worksheet_name}
          />
        </div>

        <div className="info-container">
          <h1>{worksheet.worksheet_name}</h1>
          <div className="subtitle">{worksheet.description}</div>
          <div className="price">
            {worksheet.price
              ? worksheet.price.toLocaleString() + "฿"
              : "ไม่ระบุราคา"}
          </div>

          <div className="details">
            <p>
              <strong>ระดับชั้น</strong> <br />
              <br />
              {worksheet.grade_name || "ไม่ระบุระดับชั้น"}
            </p>
            <p>
              <strong>รายวิชา</strong> <br />
              <br />
              {worksheet.subject_name || "ไม่ระบุรายวิชา"}
            </p>
            <p>
              <strong>หัวข้อ</strong> <br />
              <br />
              {worksheet.topic_name || "ไม่ระบุหัวข้อ"}
            </p>
          </div>

          <div className="buttons">
            <button
              className="add-cart"
              onClick={() => handleAddToCart(worksheet.worksheet_id)}
            >
              เพิ่มลงรถเข็น
            </button>
            <button
              className="buy"
              onClick={() =>
                navigate("/cart", {
                  state: { mode: "buy-now", productId: worksheet.worksheet_id },
                })
              }
            >
              ซื้อทันที
            </button>
          </div>

          <div className="favorite-wrapper" onClick={handleToggleFavorite}>
            {isFavorite ? (
              <FaHeart size={20} color="red" className="fav-icon" />
            ) : (
              <FaRegHeart size={20} color="black" className="fav-icon" />
            )}
            <span className="fav-text">
              {isFavorite ? "Added to Favorites" : "Add Favorites"}
            </span>
          </div>

          {/* <div className="store">
            <img src="/src/assets/hikun-Photoroom.png" alt="Store" />
            <div className="store-name">
              <p>
                <strong>store</strong>{" "}
                {worksheet.shop_name ? worksheet.shop_name : "ไม่ระบุร้านค้า"}
              </p>
            </div>
          </div> */}
          <div className="store">
            <img
              src={
                worksheet.shop_image
                  ? worksheet.shop_image.startsWith("http")
                    ? worksheet.shop_image // ✅ ถ้าเป็น Cloudinary URL
                    : `http://localhost/worky/public/uploads/shops/${worksheet.shop_image}`
                  : "http://localhost/worky/public/uploads/shops/default.png"
              }
              alt={worksheet.shop_name || "Store"}
              className="store-avatar"
            />
            <div className="store-name">
              <p>
                <strong>ร้านค้า </strong>{" "}
                {worksheet.shop_name ? worksheet.shop_name : "ไม่ระบุร้านค้า"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
