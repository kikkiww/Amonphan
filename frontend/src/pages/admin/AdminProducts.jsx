import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import AdminNavbar from "../../components/admin/NavberAd";
import AdminSidebar from "../../components/admin/SideberAd";
import "../../styles/admin/AdminProducts.css";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");

  const token = localStorage.getItem("token");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showProductModal, setShowProductModal] = useState(false);

  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [addType, setAddType] = useState("grade");
  const [addName, setAddName] = useState("");

  const fetchGrades = useCallback(async () => {
    try {
      const resGrade = await axios.get(
        "http://localhost/worky/public/api/admin/grade/list",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setGrades(resGrade.data.data || []);
    } catch (err) {
      console.error("โหลดระดับชั้นล้มเหลว:", err);
    }
  }, [token]);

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
        setErrMsg("ไม่สามารถโหลดสินค้าได้");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [token]);

  useEffect(() => {
    fetchGrades();
  }, [fetchGrades]);

  useEffect(() => {
    if (selectedGrade) {
      axios
        .get(
          `http://localhost/worky/public/api/admin/subject/${selectedGrade}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        .then((res) => setSubjects(res.data.data || []))
        .catch((err) => console.error("โหลดรายวิชาล้มเหลว:", err));
    } else {
      setSubjects([]);
    }
    setSelectedSubject("");
  }, [selectedGrade, token]);

  useEffect(() => {
    if (selectedSubject) {
      axios
        .get(
          `http://localhost/worky/public/api/admin/topic/${selectedSubject}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        .then((res) => setTopics(res.data.data || []))
        .catch((err) => console.error("โหลดหัวข้อล้มเหลว:", err));
    } else {
      setTopics([]);
    }
  }, [selectedSubject, token]);

  const handleApprove = async (id) => {
    try {
      const res = await axios.post(
        `http://localhost/worky/public/api/admin/worksheet/${id}/status`,
        { status: "approved" },
        {
          headers: { Authorization: `Bearer ${token}` },
          "Content-Type": "application/json",
        }
      );

      if (res.data.success) {
        alert("อนุมัติสินค้าเรียบร้อยแล้ว");
        setProducts((prev) => prev.filter((p) => p.worksheet_id !== id));
        setShowProductModal(false);
      } else {
        alert(res.data.message || "ไม่สามารถอนุมัติสินค้าได้");
      }
    } catch (err) {
      console.error("อนุมัติสินค้าไม่สำเร็จ:", err);
      alert("เกิดข้อผิดพลาดในการอนุมัติ");
    }
  };

  const handleReject = async (id) => {
    try {
      const res = await axios.post(
        `http://localhost/worky/public/api/admin/worksheet/${id}/status`,
        { status: "rejected" },
        {
          headers: { Authorization: `Bearer ${token}` },
          "Content-Type": "application/json",
        }
      );

      if (res.data.success) {
        alert("ปฏิเสธสินค้าเรียบร้อยแล้ว");
        setProducts((prev) => prev.filter((p) => p.worksheet_id !== id));
        setShowProductModal(false);
      } else {
        alert(res.data.message || "ไม่สามารถปฏิเสธสินค้าได้");
      }
    } catch (err) {
      console.error("Reject Error:", err);
      alert("เกิดข้อผิดพลาดในการปฏิเสธสินค้า");
    }
  };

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

  const handleAddData = async () => {
    try {
      if (!addName.trim()) return alert("กรุณากรอกชื่อข้อมูล");

      let url = "";
      let body = {};

      if (addType === "grade") {
        url = "http://localhost/worky/public/api/admin/grade/add";
        body = { grade_name: addName };
      } else if (addType === "subject") {
        if (!selectedGrade) return alert("กรุณาเลือกระดับชั้นก่อน");
        url = "http://localhost/worky/public/api/admin/subject/add";
        body = { subject_name: addName, grade_id: selectedGrade };
      } else if (addType === "topic") {
        if (!selectedSubject || !selectedGrade) {
          alert("กรุณาเลือกระดับชั้นและรายวิชาก่อนเพิ่มหัวข้อ");
          return;
        }
        url = "http://localhost/worky/public/api/admin/topic/add";
        body = {
          topic_name: addName,
          subject_id: selectedSubject,
          grade_id: selectedGrade,
        };
      }

      const res = await axios.post(url, body, {
        headers: { Authorization: `Bearer ${token}` },
        "Content-Type": "application/json",
      });

      if (res.data.status === "success") {
        alert(
          `เพิ่ม ${
            addType === "grade"
              ? "ระดับชั้น"
              : addType === "subject"
              ? "รายวิชา"
              : "หัวข้อ"
          } สำเร็จ!`
        );
        setAddName("");
        setShowAddModal(false);

        if (addType === "grade") {
          fetchGrades();
        } else if (addType === "subject") {
          setSelectedGrade((prev) => prev);
        } else if (addType === "topic") {
          setSelectedSubject((prev) => prev);
        }
      } else {
        alert(res.data.message || "ไม่สามารถเพิ่มข้อมูลได้");
      }
    } catch (err) {
      console.error("Add Error:", err);
      alert("เกิดข้อผิดพลาดในการเพิ่มข้อมูล");
    }
  };

  if (loading) return <p>กำลังโหลด...</p>;

  return (
    <div className="admin-product-layout">
      <AdminNavbar />
      <AdminSidebar />

      <div
        className="admin-product-content"
        style={{ paddingTop: "80px", flexGrow: 1 }}
      >
        <div className="admin-header">
          <h2 className="admin-product-title">จัดการสินค้า</h2>
          <button
            className="add-btn"
            onClick={() => {
              setShowAddModal(true);
              setAddType("grade");
              setAddName("");
              setSelectedGrade("");
              setSelectedSubject("");
            }}
          >
            + เพิ่มข้อมูล (ระดับชั้น / รายวิชา / หัวข้อ)
          </button>
        </div>

        {errMsg && <p className="error">{errMsg}</p>}

        <table className="admin-product-table">
          <thead>
            <tr>
              <th>รหัสสินค้า</th>
              <th>ชื่อสินค้า</th>
              <th>ร้านค้า</th>
              <th>ราคา</th>
              <th>วันที่ส่งคำขอ</th>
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
                  ไม่มีสินค้าใหม่ที่รอตรวจสอบ
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {showAddModal && (
          <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <h3>เพิ่มข้อมูลใหม่</h3>

              <label>เลือกประเภท:</label>
              <select
                value={addType}
                onChange={(e) => {
                  setAddType(e.target.value);
                  setSelectedGrade("");
                  setSelectedSubject("");
                  setAddName("");
                }}
              >
                <option value="grade">ระดับชั้น</option>
                <option value="subject">รายวิชา</option>
                <option value="topic">หัวข้อเนื้อหา</option>
              </select>

              {(addType === "subject" || addType === "topic") && (
                <>
                  <label>เลือกระดับชั้น:</label>
                  <select
                    value={selectedGrade}
                    onChange={(e) => setSelectedGrade(e.target.value)}
                  >
                    <option value="">-- เลือก --</option>
                    {grades.length > 0 ? (
                      grades.map((g) => (
                        <option key={g.grade_id} value={g.grade_id}>
                          {g.grade_name}
                        </option>
                      ))
                    ) : (
                      <option disabled>กำลังโหลด...</option>
                    )}
                  </select>
                </>
              )}

              {addType === "topic" && (
                <>
                  <label>เลือกรายวิชา:</label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    disabled={!selectedGrade}
                  >
                    <option value="">-- เลือก --</option>
                    {subjects.length > 0 ? (
                      subjects.map((s) => (
                        <option key={s.subject_id} value={s.subject_id}>
                          {s.subject_name}
                        </option>
                      ))
                    ) : (
                      <option disabled>กรุณาเลือกระดับชั้นก่อน</option>
                    )}
                  </select>

                  <label>หัวข้อที่มีอยู่:</label>
                  <ul style={{ marginLeft: "10px", color: "#555" }}>
                    {topics.length > 0 ? (
                      topics.map((t) => (
                        <li key={t.topic_id}>{t.topic_name}</li>
                      ))
                    ) : (
                      <li>
                        {selectedSubject
                          ? "ยังไม่มีหัวข้อสำหรับรายวิชานี้"
                          : "กรุณาเลือกรายวิชาก่อน"}
                      </li>
                    )}
                  </ul>
                </>
              )}

              <label>
                ชื่อ
                {addType === "grade"
                  ? "ระดับชั้น"
                  : addType === "subject"
                  ? "รายวิชา"
                  : "หัวข้อ"}
                :
              </label>
              <input
                type="text"
                placeholder="ระบุชื่อ..."
                value={addName}
                onChange={(e) => setAddName(e.target.value)}
              />

              <div className="modal-actions">
                <button className="approve-btn" onClick={handleAddData}>
                  บันทึก
                </button>
                <button
                  className="reject-btn"
                  onClick={() => setShowAddModal(false)}
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          </div>
        )}

        {showProductModal && selectedProduct && (
          <div
            className="modal-overlay"
            onClick={() => setShowProductModal(false)}
          >
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <h3>รายละเอียดสินค้า</h3>

              <div className="product-details-grid">
                <div className="product-details-col">
                  <p>
                    <b>ชื่อสินค้า:</b> {selectedProduct.worksheet_name}
                  </p>
                  <p>
                    <b>ราคา:</b> {selectedProduct.price} บาท
                  </p>
                  <p>
                    <b>ร้านค้า:</b> {selectedProduct.shop_name}
                  </p>
                  <p>
                    <b>ผู้ขาย:</b> {selectedProduct.seller_email}
                  </p>
                  <p>
                    <b>วันที่อัปโหลด:</b> {selectedProduct.upload_at}
                  </p>
                  <p>
                    <b>ระดับชั้น:</b> {selectedProduct.grade_name}
                  </p>
                  <p>
                    <b>รายวิชา:</b> {selectedProduct.subject_name}
                  </p>
                  <p>
                    <b>หัวข้อเนื้อหา:</b> {selectedProduct.topic_name}
                  </p>
                </div>
                <div className="product-details-col preview-col">
                  {selectedProduct.preview_image && (
                    <img
                      src={`http://localhost/worky/public/uploads/worksheets/${selectedProduct.preview_image}`}
                      alt="preview"
                      style={{
                        width: "100%",
                        maxWidth: "250px",
                        borderRadius: "8px",
                        margin: "10px 0",
                      }}
                    />
                  )}
                  {selectedProduct.file_path && (
                    <a
                      href={`http://localhost/worky/public/uploads/worksheets/${selectedProduct.file_path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="view-pdf-btn"
                      style={{
                        display: "block",
                        textAlign: "center",
                        marginTop: "10px",
                      }}
                    >
                      ดูไฟล์ PDF (สำหรับตรวจสอบ)
                    </a>
                  )}
                </div>
              </div>

              <div className="modal-actions">
                <button
                  className="approve-btn"
                  onClick={() => handleApprove(selectedProduct.worksheet_id)}
                >
                  อนุมัติ
                </button>
                <button
                  className="reject-btn"
                  onClick={() => handleReject(selectedProduct.worksheet_id)}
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

export default AdminProducts;
