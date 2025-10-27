import React, { useState, useEffect } from "react";
import axios from "axios";
import AdminNavbar from "../../components/admin/NavberAd";
import AdminSidebar from "../../components/admin/SideberAd";
import "../../styles/admin/AdminAddProduct.css";
import { CiCircleQuestion } from "react-icons/ci";
import { LiaCheckCircleSolid } from "react-icons/lia";

const AdminAddProduct = () => {
  const [form, setForm] = useState({
    worksheet_name: "",
    description: "",
    file_name: null,
    sample_file: null,
    grade_id: "",
    subject_id: "",
    topic_id: "",
    price: "",
  });

  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);

  const [showPopup, setShowPopup] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  // โหลดระดับชั้น
  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const res = await axios.get(
          "http://localhost/worky/public/api/admin/grade/list",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setGrades(res.data.data || []);
      } catch (err) {
        console.error("โหลดระดับชั้นล้มเหลว:", err);
      }
    };
    fetchGrades();
  }, [token]);

  // โหลดรายวิชา
  useEffect(() => {
    if (!form.grade_id) {
      setSubjects([]);
      return;
    }
    const fetchSubjects = async () => {
      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/admin/subject/${form.grade_id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setSubjects(res.data.data || []);
      } catch (err) {
        console.error("โหลดรายวิชาล้มเหลว:", err);
      }
    };
    fetchSubjects();
  }, [form.grade_id, token]);

  // โหลดหัวข้อ
  useEffect(() => {
    if (!form.subject_id) {
      setTopics([]);
      return;
    }
    const fetchTopics = async () => {
      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/admin/topic/${form.subject_id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setTopics(res.data.data || []);
      } catch (err) {
        console.error("โหลดหัวข้อล้มเหลว:", err);
      }
    };
    fetchTopics();
  }, [form.subject_id, token]);

  // handleChange
  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      setForm((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  // อัปโหลด
  const handleSubmit = async () => {
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append("worksheet_name", form.worksheet_name);
      fd.append("description", form.description);
      fd.append("price", form.price);
      fd.append("grade_id", form.grade_id);
      fd.append("subject_id", form.subject_id);
      fd.append("topic_id", form.topic_id);
      fd.append("file_name", form.file_name);
      fd.append("sample_files", form.sample_file);

      const res = await axios.post(
        "http://localhost/worky/public/api/admin/upload-worksheet",
        fd,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (res.data.success) {
        setShowPopup(false);
        setShowSuccessPopup(true);
      } else {
        alert(res.data.message || "เพิ่มสินค้าไม่สำเร็จ");
      }
    } catch (err) {
      console.error("Upload Error:", err);
      alert("เกิดข้อผิดพลาดในการเพิ่มสินค้า");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="adminadd-layout">
      <AdminNavbar />
      <AdminSidebar />
      <div className="adminadd-page">
        <h4 className="adminadd-title">เพิ่มสินค้าใหม่ (Admin)</h4>

        <form
          className="adminadd-form"
          onSubmit={(e) => {
            e.preventDefault();
            setShowPopup(true);
          }}
        >
          {/* ชื่อสินค้า */}
          <div className="adminadd-card">
            <label>ชื่อสินค้า</label>
            <input
              type="text"
              name="worksheet_name"
              value={form.worksheet_name}
              onChange={handleChange}
              placeholder="ชื่อสินค้า"
              required
            />
          </div>
          {/* คำอธิบายสินค้า */}
          <div className="form-card">
            <label>คำอธิบายสินค้า</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="อธิบายเนื้อหาใบงาน เช่น ใบงานนี้เหมาะสำหรับ ป.2 เน้นฝึกทักษะคณิตพื้นฐาน"
              rows="3"
              required
            ></textarea>
          </div>

          {/* อัปโหลดไฟล์ */}
          <div className="adminadd-card adminadd-file-row">
            {/* ไฟล์หลัก */}
            <div className="adminadd-file-col">
              <label>ไฟล์ใบงานหลัก (PDF)</label>
              <div
                className="adminadd-uploadbox"
                onClick={() => document.getElementById("file_name").click()}
              >
                {form.file_name ? (
                  <div className="adminadd-file-info">
                    <span>📄 {form.file_name.name}</span>
                    <button
                      type="button"
                      className="adminadd-remove-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setForm((prev) => ({ ...prev, file_name: null }));
                      }}
                    >
                      ❌
                    </button>
                  </div>
                ) : (
                  <div className="adminadd-upload-placeholder">
                    <span className="adminadd-upload-icon">📂</span>
                    <p>คลิกเพื่ออัปโหลด</p>
                    <small>รองรับเฉพาะ PDF</small>
                  </div>
                )}
                <input
                  id="file_name"
                  type="file"
                  name="file_name"
                  accept="application/pdf"
                  onChange={handleChange}
                  style={{ display: "none" }}
                />
              </div>
            </div>

            {/* ไฟล์ตัวอย่าง */}
            <div className="adminadd-file-col">
              <label>ไฟล์ตัวอย่าง (PDF)</label>
              <div
                className="adminadd-uploadbox"
                onClick={() => document.getElementById("sample_file").click()}
              >
                {form.sample_file ? (
                  <div className="adminadd-file-info">
                    <span>📄 {form.sample_file.name}</span>
                    <button
                      type="button"
                      className="adminadd-remove-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setForm((prev) => ({ ...prev, sample_file: null }));
                      }}
                    >
                      ❌
                    </button>
                  </div>
                ) : (
                  <div className="adminadd-upload-placeholder">
                    <span className="adminadd-upload-icon">⬆️</span>
                    <p>คลิกเพื่ออัปโหลด</p>
                    <small>รองรับเฉพาะ PDF</small>
                  </div>
                )}
                <input
                  id="sample_file"
                  type="file"
                  name="sample_file"
                  accept="application/pdf"
                  onChange={handleChange}
                  style={{ display: "none" }}
                />
              </div>
            </div>
          </div>

          {/* ระดับชั้น */}
          <div className="adminadd-card">
            <label>ระดับชั้น</label>
            <div className="adminadd-radio-group">
              {grades.map((g) => (
                <label key={g.grade_id} className="adminadd-radio">
                  <input
                    type="radio"
                    name="grade_id"
                    value={String(g.grade_id)}
                    checked={form.grade_id === String(g.grade_id)}
                    onChange={handleChange}
                  />
                  <span className="adminadd-radiomark"></span> {g.grade_name}
                </label>
              ))}
            </div>
          </div>

          {/* รายวิชา */}
          <div className="adminadd-card">
            <label>รายวิชา</label>
            <select
              name="subject_id"
              value={form.subject_id}
              onChange={handleChange}
              required
            >
              <option value="">เลือกวิชา</option>
              {subjects.map((s) => (
                <option key={s.subject_id} value={String(s.subject_id)}>
                  {s.subject_name}
                </option>
              ))}
            </select>
          </div>

          {/* หัวข้อเนื้อหา */}
          <div className="adminadd-card">
            <label>หัวข้อเนื้อหา</label>
            <select
              name="topic_id"
              value={form.topic_id}
              onChange={handleChange}
              required
            >
              <option value="">เลือกหัวข้อ</option>
              {topics.map((t) => (
                <option key={t.topic_id} value={String(t.topic_id)}>
                  {t.topic_name}
                </option>
              ))}
            </select>
          </div>

          {/* ราคา */}
          <div className="adminadd-card">
            <label>ราคา (บาท)</label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="฿ 0.00"
              step="0.01"
              required
            />
          </div>

          {/* ปุ่ม */}
          <div className="adminadd-actions">
            <button
              type="button"
              className="adminadd-cancel"
              onClick={() => (window.location.href = "/admin/shops")}
            >
              ยกเลิก
            </button>
            <button type="submit" className="adminadd-save">
              บันทึก
            </button>
          </div>
        </form>

        {/* Popup ยืนยัน */}
        {showPopup && (
          <div
            className="adminadd-popup-overlay"
            onClick={() => setShowPopup(false)}
          >
            <div
              className="adminadd-popup-box"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="adminadd-popup-icon">
                <CiCircleQuestion color="#e74c3c" size={80} />
              </div>
              <h4>ยืนยันการเพิ่มสินค้า</h4>
              <p>
                คุณต้องการเพิ่มสินค้า <b>{form.worksheet_name}</b> ใช่หรือไม่?
              </p>
              <button
                onClick={handleSubmit}
                className="adminadd-btn-confirm"
                disabled={loading}
              >
                {loading ? "กำลังบันทึก..." : "ยืนยัน"}
              </button>
            </div>
          </div>
        )}

        {/* Popup สำเร็จ */}
        {showSuccessPopup && (
          <div
            className="adminadd-popup-overlay"
            onClick={() => setShowSuccessPopup(false)}
          >
            <div
              className="adminadd-popup-box"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="adminadd-popup-icon">
                <LiaCheckCircleSolid size={80} color="#e74c3c" />
              </div>
              <h4>เพิ่มสินค้าเรียบร้อย!</h4>
              <p>ข้อมูลถูกบันทึกลงในระบบแล้ว</p>
              <button
                onClick={() => (window.location.href = "/admin/shops")}
                className="adminadd-btn-success"
              >
                ตกลง
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAddProduct;
