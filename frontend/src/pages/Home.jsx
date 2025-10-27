import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Worksheet from "../components/Worksheet";
import "../styles/Home.css";

export default function Home({ isLoggedIn }) {
  const [worksheet, setWorksheet] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    fetch("http://localhost/worky/public/api/home/works", { headers })
      .then(async (res) => {
        if (!res.ok) {
          console.error("โหลดข้อมูลล้มเหลว:", res.status);
          return { data: [] };
        }
        return await res.json();
      })
      .then((data) => {
        console.log("ดูค่ารูปภาพ:", data.data);
        setWorksheet(data.data || []);
      })
      .catch((err) => console.error("เกิดข้อผิดพลาด:", err));
  }, []);

  return (
    <div className="page-layout">
      <Navbar isLoggedIn={isLoggedIn} />
      <Sidebar />
      <div className="page-content">
        <div className="worksheet-grid" style={{ paddingTop: "20px" }}>
          {worksheet && worksheet.length > 0 ? (
            worksheet.map((w, i) => (
              <Worksheet
                key={i}
                id={w.worksheet_id}
                title={w.worksheet_name}
                price={w.price}
                image={`http://localhost/worky/public/uploads/worksheets/${w.preview_image}`}
              />
            ))
          ) : (
            <p>ไม่มีสินค้า</p>
          )}
        </div>
      </div>
    </div>
  );
}
