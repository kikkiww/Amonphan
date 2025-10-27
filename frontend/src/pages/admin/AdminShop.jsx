import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../../components/admin/NavberAd";
import AdminSidebar from "../../components/admin/SideberAd";
import "../../styles/admin/AdminShop.css";
const AdminShops = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(
          "http://localhost/worky/public/api/admin/shop-products?shop_id=21",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setProducts(res.data.data || []);
      } catch (err) {
        console.error("โหลดสินค้าล้มเหลว:", err);
        Swal.fire("ผิดพลาด!", "ไม่สามารถโหลดสินค้าได้", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [token]);

  // ✅ โหลดระดับชั้น
  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const res = await axios.get(
          "http://localhost/worky/public/api/home/grades"
        );
        setGrades(res.data.data || []);
      } catch (err) {
        console.error("โหลดระดับชั้นล้มเหลว:", err);
      }
    };
    fetchGrades();
  }, []);

  // ✅ โหลดรายวิชาเมื่อเลือก grade
  useEffect(() => {
    if (!editProduct?.grade_id) return;
    const fetchSubjects = async () => {
      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/home/subject?grade_id=${editProduct.grade_id}`
        );
        setSubjects(res.data.data || []);
      } catch (err) {
        console.error("โหลดรายวิชาล้มเหลว:", err);
      }
    };
    fetchSubjects();
  }, [editProduct?.grade_id]);

  // ✅ โหลดหัวข้อเมื่อเลือก subject
  useEffect(() => {
    if (!editProduct?.subject_id) return;
    const fetchTopics = async () => {
      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/home/topic?subject_id=${editProduct.subject_id}`
        );
        setTopics(res.data.data || []);
      } catch (err) {
        console.error("โหลดหัวข้อล้มเหลว:", err);
      }
    };
    fetchTopics();
  }, [editProduct?.subject_id]);

  // ✅ เปิด Modal
  const openEditModal = (p) => {
    setEditProduct({ ...p });
    setEditModalOpen(true);
  };

  // ✅ ปิด Modal
  const closeEditModal = () => {
    setEditModalOpen(false);
    setEditProduct(null);
  };

  // ✅ อัปเดตสินค้า
  const handleUpdate = async () => {
    try {
      const payload = {
        worksheet_id: editProduct.worksheet_id,
        worksheet_name: editProduct.worksheet_name,
        price: parseFloat(editProduct.price),
        grade_id: parseInt(editProduct.grade_id),
        subject_id: parseInt(editProduct.subject_id),
        topic_id: parseInt(editProduct.topic_id),
      };

      await axios.post(
        "http://localhost/worky/public/api/admin/shop-products/update",
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Swal.fire("สำเร็จ!", "อัปเดตข้อมูลเรียบร้อยแล้ว", "success");
      closeEditModal();
      setProducts((prev) =>
        prev.map((p) =>
          p.worksheet_id === editProduct.worksheet_id ? { ...p, ...payload } : p
        )
      );
    } catch (err) {
      console.error("อัปเดตสินค้าไม่สำเร็จ:", err);
      Swal.fire("ผิดพลาด!", "ไม่สามารถอัปเดตสินค้าได้", "error");
    }
  };

  // ✅ ปิด/เปิดการขาย
  const handleToggle = async (worksheet_id, newStatus) => {
    try {
      await axios.post(
        "http://localhost/worky/public/api/admin/shop-products/toggle",
        { worksheet_id, is_active: newStatus ? 1 : 0 },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setProducts((prev) =>
        prev.map((p) =>
          p.worksheet_id === worksheet_id
            ? { ...p, is_active: newStatus ? 1 : 0 }
            : p
        )
      );

      Swal.fire(
        "สำเร็จ!",
        newStatus ? "เปิดการขายเรียบร้อยแล้ว" : "ปิดการขายสำเร็จ",
        "info"
      );
    } catch (err) {
      console.error("อัปเดตสถานะไม่สำเร็จ:", err);
      Swal.fire("ผิดพลาด!", "ไม่สามารถอัปเดตสถานะสินค้าได้", "error");
    }
  };

  if (loading) return <p>กำลังโหลดข้อมูลสินค้า...</p>;

  return (
    <div className="admin-shop-dashboard">
      {/* <AdminNavbar /> */}
      <AdminSidebar />
      <div
        className="admin-shop-page"
        style={{ paddingTop: "80px", flexGrow: 1 }}
      >
        <div className="header-actions">
          <h4>สินค้าในร้าน Worky Official</h4>
          <button
            className="add-btn"
            onClick={() => navigate("/admin/add-product")}
          >
            + เพิ่มสินค้าใหม่
          </button>
        </div>

        <table className="product-table">
          <thead>
            <tr>
              <th>สินค้า</th>
              <th>ชื่อสินค้า</th>
              <th>ราคา</th>
              <th>ระดับชั้น</th>
              <th>วันที่อัปโหลด</th>
              <th>สถานะ</th>
              <th>การจัดการ</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={i}>
                <td>
                  <img
                    src={`http://localhost/worky/public/uploads/worksheets/${p.preview_image}`}
                    alt={p.worksheet_name}
                    className="preview-img"
                  />
                </td>
                <td>{p.worksheet_name}</td>
                <td>{p.price} บาท</td>
                <td>{p.grade_name}</td>
                <td>{p.upload_at}</td>

                <td>
                  <span
                    className={`status-badge ${
                      p.is_active ? "active" : "inactive"
                    }`}
                  >
                    {p.is_active ? "เปิดขาย" : "ปิดขาย"}
                  </span>
                </td>
                <td>
                  <button className="edit-btn" onClick={() => openEditModal(p)}>
                    แก้ไข
                  </button>
                  <button
                    className={`toggle-btn ${p.is_active ? "off" : "on"}`}
                    onClick={() => handleToggle(p.worksheet_id, !p.is_active)}
                  >
                    {p.is_active ? "ปิดขาย" : "เปิดขาย"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal แก้ไข */}
      {editModalOpen && editProduct && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>แก้ไขสินค้า</h3>
            <label>ชื่อสินค้า</label>
            <input
              value={editProduct.worksheet_name}
              onChange={(e) =>
                setEditProduct({
                  ...editProduct,
                  worksheet_name: e.target.value,
                })
              }
            />
            <label>ราคา (บาท)</label>
            <input
              type="number"
              value={editProduct.price}
              onChange={(e) =>
                setEditProduct({ ...editProduct, price: e.target.value })
              }
            />
            <label>ระดับชั้น</label>
            <select
              value={editProduct.grade_id || ""}
              onChange={(e) =>
                setEditProduct({ ...editProduct, grade_id: e.target.value })
              }
            >
              <option value="">เลือกระดับชั้น</option>
              {grades.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>

            <label>รายวิชา</label>
            <select
              value={editProduct.subject_id || ""}
              onChange={(e) =>
                setEditProduct({ ...editProduct, subject_id: e.target.value })
              }
            >
              <option value="">เลือกรายวิชา</option>
              {subjects.map((s) => (
                <option key={s.subject_id} value={s.subject_id}>
                  {s.subject_name}
                </option>
              ))}
            </select>

            <label>หัวข้อเนื้อหา</label>
            <select
              value={editProduct.topic_id || ""}
              onChange={(e) =>
                setEditProduct({ ...editProduct, topic_id: e.target.value })
              }
            >
              <option value="">เลือกหัวข้อ</option>
              {topics.map((t) => (
                <option key={t.topic_id} value={t.topic_id}>
                  {t.topic_name}
                </option>
              ))}
            </select>

            <div className="modal-actions">
              <button className="save-btn" onClick={handleUpdate}>
                บันทึก
              </button>
              <button className="cancel-btn" onClick={closeEditModal}>
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminShops;
