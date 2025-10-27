import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminNavbar from "../../components/admin/NavberAd";
import AdminSidebar from "../../components/admin/SideberAd";
// import "../../styles/admin/AdminProducts.css";
import "../../styles/admin/AdminPendingWorksheets.css";
const AdminPendingWorksheets = () => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  // ✅ โหลดใบงานที่รอตรวจสอบ
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(
          "http://localhost/worky/public/api/admin/pending-products",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setProducts(res?.data?.data || []);
      } catch (err) {
        console.error("โหลดสินค้าล้มเหลว:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [token]);

  // ✅ แสดงรายละเอียดใบงาน
  const handleViewDetails = async (id) => {
    try {
      const res = await axios.get(
        `http://localhost/worky/public/api/admin/product/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSelectedProduct(res.data.data);
      setShowProductModal(true);
    } catch (err) {
      console.error("โหลดรายละเอียดล้มเหลว", err);
    }
  };

  // ✅ อนุมัติ/ปฏิเสธ
  const handleStatusUpdate = async (id, status) => {
    try {
      const res = await axios.post(
        `http://localhost/worky/public/api/admin/worksheet/${id}/status`,
        { status },
        {
          headers: { Authorization: `Bearer ${token}` },
          "Content-Type": "application/json",
        }
      );

      if (res.data.success) {
        alert(status === "approved" ? "อนุมัติสำเร็จ" : "ปฏิเสธเรียบร้อย");
        setProducts((prev) => prev.filter((p) => p.worksheet_id !== id));
        setShowProductModal(false);
      } else {
        alert(res.data.message || "ไม่สามารถอัปเดตสถานะได้");
      }
    } catch (err) {
      console.error("Error:", err);
      alert("เกิดข้อผิดพลาดในการอัปเดตสถานะ");
    }
  };

  if (loading) return <p>กำลังโหลดข้อมูล...</p>;

  return (
    <div className="admin-product-layout">
      {/* <AdminNavbar /> */}
      <AdminSidebar />

      <div className="admin-product-content" style={{ paddingTop: "80px" }}>
        <h2 className="admin-product-title">ตรวจสอบใบงานรออนุมัติ</h2>

        <table className="admin-product-table">
          <thead>
            <tr>
              <th>รหัสใบงาน</th>
              <th>ชื่อใบงาน</th>
              <th>ร้านค้า</th>
              <th>ราคา</th>
              <th>วันที่อัปโหลด</th>
              <th>สถานะ</th>
              <th>การดำเนินการ</th>
            </tr>
          </thead>
          <tbody>
            {products.length > 0 ? (
              products.map((p, i) => (
                <tr key={i}>
                  <td>{p.worksheet_id}</td>
                  <td>{p.worksheet_name}</td>
                  <td>{p.shop_name}</td>
                  <td>{p.price} บาท</td>
                  <td>{p.upload_at}</td>
                  <td>
                    <span className="admin-product-status pending">
                      รอตรวจสอบ
                    </span>
                  </td>
                  <td>
                    <button
                      className="admin-product-approve-btn"
                      onClick={() => handleViewDetails(p.worksheet_id)}
                    >
                      ตรวจสอบ
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: "center" }}>
                  ไม่มีใบงานใหม่ที่รอตรวจสอบ
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* ✅ Modal แสดงรายละเอียดใบงาน */}
        {showProductModal && selectedProduct && (
          <div
            className="modal-overlay"
            onClick={() => setShowProductModal(false)}
          >
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <h3>รายละเอียดใบงาน</h3>

              <p>
                <b>ชื่อ:</b> {selectedProduct.worksheet_name}
              </p>
              <p>
                <b>ร้านค้า:</b> {selectedProduct.shop_name}
              </p>
              <p>
                <b>ราคา:</b> {selectedProduct.price} บาท
              </p>
              <p>
                <b>ระดับชั้น:</b> {selectedProduct.grade_name}
              </p>
              <p>
                <b>รายวิชา:</b> {selectedProduct.subject_name}
              </p>
              <p>
                <b>หัวข้อ:</b> {selectedProduct.topic_name}
              </p>

              {selectedProduct.preview_image && (
                <img
                  src={`http://localhost/worky/public/uploads/worksheets/${selectedProduct.preview_image}`}
                  alt="preview"
                  style={{ width: "200px", margin: "10px 0" }}
                />
              )}

              <div className="modal-actions">
                <button
                  className="approve-btn"
                  onClick={() =>
                    handleStatusUpdate(selectedProduct.worksheet_id, "approved")
                  }
                >
                  อนุมัติ
                </button>
                <button
                  className="reject-btn"
                  onClick={() =>
                    handleStatusUpdate(selectedProduct.worksheet_id, "rejected")
                  }
                >
                  ปฏิเสธ
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPendingWorksheets;
