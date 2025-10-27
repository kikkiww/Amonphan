import React, { useState, useEffect } from "react";
import axios from "axios";
import Shopsideber from "../../components/shop/Shopsideber";
import "../../styles/shop/AddProduct.css";
import { useNavigate } from "react-router-dom";
import { CiCircleQuestion } from "react-icons/ci";
import { LiaCheckCircleSolid } from "react-icons/lia";

const AddProduct = () => {
  const [form, setForm] = useState({
    worksheet_name: "",
    description: "",
    sample_file: null,
    file_name: null,
    grade: "",
    subject: "",
    topic: "",
    price: "",
  });

  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [shop, setShop] = useState(null);

  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const [errMsg, setErrMsg] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [loading, setLoading] = useState(false);

  const member_email = localStorage.getItem("member_email");
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  // ✅ โหลดข้อมูลร้านค้า
  useEffect(() => {
    const fetchShop = async () => {
      if (!member_email) {
        setErrMsg("กรุณาเข้าสู่ระบบก่อน");
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/member/my-shop`,
          {
            params: { member_email },
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );
        console.log("Shop API response:", res.data);
        const payload = res?.data?.data || res?.data || {};
        setShop(payload);
      } catch (err) {
        console.error("โหลดข้อมูลร้านล้มเหลว:", err);
        setErrMsg("ไม่สามารถโหลดข้อมูลร้านได้");
      } finally {
        setLoading(false);
      }
    };

    fetchShop();
  }, [member_email, token]);

  // โหลดเกรด
  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const res = await axios.get(
          "http://localhost/worky/public/api/home/grades",
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );
        setGrades(res.data.data || []);
      } catch (err) {
        console.error("โหลดเกรดล้มเหลว:", err);
      }
    };
    fetchGrades();
  }, [token]);

  // ✅ โหลดรายวิชา
  useEffect(() => {
    if (!form.grade) {
      setSubjects([]);
      return;
    }
    const fetchSubjects = async () => {
      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/home/subject?grade_id=${form.grade}`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );
        setSubjects(res.data.data || []);
      } catch (err) {
        console.error("โหลดรายวิชาล้มเหลว:", err);
      }
    };
    fetchSubjects();
  }, [form.grade, token]);

  // ✅ โหลดหัวข้อ
  useEffect(() => {
    if (!form.subject) {
      setTopics([]);
      return;
    }
    const fetchTopics = async () => {
      try {
        const res = await axios.get(
          `http://localhost/worky/public/api/home/topic?subject_id=${form.subject}`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );
        setTopics(res.data.data || []);
      } catch (err) {
        console.error("โหลดหัวข้อไม่สำเร็จ:", err);
      }
    };
    fetchTopics();
  }, [form.subject, token]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      setForm((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const confirmSubmit = async () => {
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append("worksheet_name", form.worksheet_name);
      fd.append("description", form.description);
      fd.append("price", form.price);
      fd.append("grade_id", form.grade);
      fd.append("subject_id", form.subject);
      fd.append("topic_id", form.topic);

      if (form.sample_file) fd.append("sample_files", form.sample_file);
      if (form.file_name) fd.append("file_name", form.file_name);

      const res = await axios.post(
        "http://localhost/worky/public/api/member/upload-worksheet",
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
        alert(res.data.message || "เพิ่มสินค้าไม่สำเร็จ ");
      }
    } catch (err) {
      console.error("Upload Error:", err);
      alert("เกิดข้อผิดพลาดในการเพิ่มสินค้า");
    } finally {
      setLoading(false);
    }
  };
  if (!shop) return <p>กำลังโหลดข้อมูลร้านค้า...</p>;

  if (errMsg) {
    return (
      <div style={{ color: "crimson" }}>
        <p>{errMsg}</p>
        {!member_email && (
          <button onClick={() => navigate("/signin")}>ไปหน้าเข้าสู่ระบบ</button>
        )}
      </div>
    );
  }

  return (
    <div className="shop-dashboard">
      <Shopsideber shopName={shop?.shop?.shop_name} />
      <div className="shop-page">
        <h4 className="page-title">อัปโหลดสินค้าใหม่</h4>

        <form
          className="product-form"
          onSubmit={(e) => {
            e.preventDefault();
            setShowPopup(true);
          }}
        >
          {/* ชื่อสินค้า */}
          <div className="form-card">
            <label>ชื่อสินค้า</label>
            <input
              type="text"
              name="worksheet_name"
              value={form.worksheet_name}
              onChange={handleChange}
              placeholder="เช่น What's the matter"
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

          {/* ไฟล์ตัวอย่าง + ไฟล์ใบงาน */}
          <div className="form-card file-row">
            {/* ไฟล์ตัวอย่าง */}
            <div className="file-column">
              <label>ไฟล์ตัวอย่าง</label>
              <div
                className="upload-box"
                onClick={() => document.getElementById("sample_file").click()}
              >
                {form.sample_file ? (
                  <div className="file-info">
                    <span>📄 {form.sample_file.name}</span>
                    <button
                      type="button"
                      className="remove-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setForm((prev) => ({ ...prev, sample_file: null }));
                      }}
                    >
                      ❌
                    </button>
                  </div>
                ) : (
                  <div className="upload-placeholder">
                    <span className="upload-icon">⬆️</span>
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

            {/* ไฟล์ใบงาน */}
            <div className="file-column">
              <label>ไฟล์ใบงาน</label>
              <div
                className="upload-box"
                onClick={() => document.getElementById("file_name").click()}
              >
                {form.file_name ? (
                  <div className="file-info">
                    <span>📄 {form.file_name.name}</span>
                    <button
                      type="button"
                      className="remove-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setForm((prev) => ({ ...prev, file_name: null }));
                      }}
                    >
                      ❌
                    </button>
                  </div>
                ) : (
                  <div className="upload-placeholder">
                    <span className="upload-icon">📂</span>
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
          </div>

          {/* ระดับชั้น (radio จาก API) */}
          <div className="form-card">
            <label>ระดับชั้น</label>
            <div className="radio-group">
              {grades.map((g, index) => (
                <label key={`grade-${index}`} className="custom-radio">
                  <input
                    type="radio"
                    name="grade"
                    value={String(g.id)}
                    checked={form.grade === String(g.id)}
                    onChange={handleChange}
                  />
                  <span className="radiomark"></span> {g.name}
                </label>
              ))}
            </div>
          </div>

          {/* รายวิชา */}
          <div className="form-card">
            <label>รายวิชา</label>
            <select
              name="subject"
              value={form.subject}
              onChange={handleChange}
              required
            >
              <option value="">เลือกวิชา</option>
              {subjects.map((s, index) => (
                <option key={`subject-${index}`} value={String(s.subject_id)}>
                  {s.subject_name}
                </option>
              ))}
            </select>
          </div>

          {/* หัวข้อเนื้อหา */}
          <div className="form-card">
            <label>หัวข้อเนื้อหา</label>
            <div className="radio-group">
              {topics.map((t, index) => (
                <label key={`topic-${index}`} className="custom-radio">
                  <input
                    type="radio"
                    name="topic"
                    value={String(t.topic_id)}
                    checked={form.topic === String(t.topic_id)}
                    onChange={handleChange}
                  />
                  <span className="radiomark"></span> {t.topic_name}
                </label>
              ))}
            </div>
          </div>

          {/* ราคา */}
          <div className="form-card">
            <label>ราคา</label>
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
          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={() => (window.location.href = "/shop/product")}
            >
              ยกเลิก
            </button>
            <button type="submit" className="save-btn">
              บันทึก
            </button>
          </div>
        </form>

        {/* Popup ยืนยัน */}
        {showPopup && (
          <div className="popup-overlay" onClick={() => setShowPopup(false)}>
            <div
              className="popup-box modern"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="popup-icon">
                <CiCircleQuestion color="#22c55e" size={80} />
              </div>
              <h4>ยืนยันการเพิ่มสินค้า</h4>
              <p>
                คุณต้องการเพิ่มสินค้า <b>{form.worksheet_name}</b> ใช่หรือไม่?
              </p>
              <button
                onClick={confirmSubmit}
                className="save-btn big confirm"
                disabled={loading}
              >
                {loading ? "กำลังบันทึก..." : "ยืนยัน"}
              </button>
            </div>
          </div>
        )}

        {showSuccessPopup && (
          <div
            className="popup-overlay"
            onClick={() => setShowSuccessPopup(false)}
          >
            <div
              className="popup-box modern"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="popup-icon">
                <LiaCheckCircleSolid size={80} color="#22c55e" />
              </div>
              <h4>บันทึกข้อมูลเรียบร้อย</h4>
              <p>ข้อมูลของคุณถูกบันทึกแล้ว และรอการตรวจสอบจากผู้ดูแล</p>
              <button
                onClick={() => {
                  setShowSuccessPopup(false);
                  navigate("/shop/product");
                }}
                className="save-btn big success"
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

export default AddProduct;
// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import Shopsideber from "../../components/shop/Shopsideber";
// import "../../styles/shop/AddProduct.css";
// import { useNavigate } from "react-router-dom";
// import { CiCircleQuestion } from "react-icons/ci";
// import { LiaCheckCircleSolid } from "react-icons/lia";

// const AddProduct = () => {
//   const [form, setForm] = useState({
//     worksheet_name: "",
//     description: "", // ✅ เพิ่มฟิลด์คำอธิบาย
//     sample_file: null,
//     file_name: null,
//     grade: "",
//     subject: "",
//     topic: "",
//     price: "",
//   });

//   const [grades, setGrades] = useState([]);
//   const [subjects, setSubjects] = useState([]);
//   const [topics, setTopics] = useState([]);
//   const [shop, setShop] = useState(null);

//   const [showSuccessPopup, setShowSuccessPopup] = useState(false);
//   const [errMsg, setErrMsg] = useState("");
//   const [showPopup, setShowPopup] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const member_email = localStorage.getItem("member_email");
//   const token = localStorage.getItem("token");
//   const navigate = useNavigate();

//   // ✅ โหลดข้อมูลร้านค้า
//   useEffect(() => {
//     const fetchShop = async () => {
//       if (!member_email) {
//         setErrMsg("กรุณาเข้าสู่ระบบก่อน");
//         setLoading(false);
//         return;
//       }

//       try {
//         const res = await axios.get(
//           `http://localhost/worky/public/api/member/my-shop`,
//           {
//             params: { member_email },
//             headers: token ? { Authorization: `Bearer ${token}` } : undefined,
//           }
//         );
//         const payload = res?.data?.data || res?.data || {};
//         setShop(payload);
//       } catch (err) {
//         console.error("โหลดข้อมูลร้านล้มเหลว:", err);
//         setErrMsg("ไม่สามารถโหลดข้อมูลร้านได้");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchShop();
//   }, [member_email, token]);

//   // ✅ โหลดเกรด
//   useEffect(() => {
//     const fetchGrades = async () => {
//       try {
//         const res = await axios.get(
//           "http://localhost/worky/public/api/home/grades",
//           {
//             headers: token ? { Authorization: `Bearer ${token}` } : undefined,
//           }
//         );
//         setGrades(res.data.data || []);
//       } catch (err) {
//         console.error("โหลดเกรดล้มเหลว:", err);
//       }
//     };
//     fetchGrades();
//   }, [token]);

//   // ✅ โหลดรายวิชา
//   useEffect(() => {
//     if (!form.grade) {
//       setSubjects([]);
//       return;
//     }
//     const fetchSubjects = async () => {
//       try {
//         const res = await axios.get(
//           `http://localhost/worky/public/api/home/subject?grade_id=${form.grade}`,
//           {
//             headers: token ? { Authorization: `Bearer ${token}` } : undefined,
//           }
//         );
//         setSubjects(res.data.data || []);
//       } catch (err) {
//         console.error("โหลดรายวิชาล้มเหลว:", err);
//       }
//     };
//     fetchSubjects();
//   }, [form.grade, token]);

//   // ✅ โหลดหัวข้อ
//   useEffect(() => {
//     if (!form.subject) {
//       setTopics([]);
//       return;
//     }
//     const fetchTopics = async () => {
//       try {
//         const res = await axios.get(
//           `http://localhost/worky/public/api/home/topic?subject_id=${form.subject}`,
//           {
//             headers: token ? { Authorization: `Bearer ${token}` } : undefined,
//           }
//         );
//         setTopics(res.data.data || []);
//       } catch (err) {
//         console.error("โหลดหัวข้อไม่สำเร็จ:", err);
//       }
//     };
//     fetchTopics();
//   }, [form.subject, token]);

//   // ✅ ฟังก์ชันเปลี่ยนค่าในฟอร์ม
//   const handleChange = (e) => {
//     const { name, value, type, files } = e.target;
//     if (type === "file") {
//       setForm((prev) => ({ ...prev, [name]: files[0] }));
//     } else {
//       setForm((prev) => ({ ...prev, [name]: value }));
//     }
//   };

//   // ✅ ฟังก์ชันบันทึก
//   const confirmSubmit = async () => {
//     try {
//       setLoading(true);
//       const fd = new FormData();
//       fd.append("worksheet_name", form.worksheet_name);
//       fd.append("description", form.description); // ✅ เพิ่มคำอธิบาย
//       fd.append("price", form.price);
//       fd.append("grade_id", form.grade);
//       fd.append("subject_id", form.subject);
//       fd.append("topic_id", form.topic);

//       if (form.sample_file) fd.append("sample_files", form.sample_file);
//       if (form.file_name) fd.append("file_name", form.file_name);

//       const res = await axios.post(
//         "http://localhost/worky/public/api/member/upload-worksheet",
//         fd,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "multipart/form-data",
//           },
//         }
//       );

//       if (res.data.success) {
//         setShowPopup(false);
//         setShowSuccessPopup(true);
//       } else {
//         alert(res.data.message || "เพิ่มสินค้าไม่สำเร็จ");
//       }
//     } catch (err) {
//       console.error("Upload Error:", err);
//       alert("เกิดข้อผิดพลาดในการเพิ่มสินค้า");
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (!shop) return <p>กำลังโหลดข้อมูลร้านค้า...</p>;

//   if (errMsg) {
//     return (
//       <div style={{ color: "crimson" }}>
//         <p>{errMsg}</p>
//         {!member_email && (
//           <button onClick={() => navigate("/signin")}>ไปหน้าเข้าสู่ระบบ</button>
//         )}
//       </div>
//     );
//   }

//   return (
//     <div className="shop-dashboard">
//       <Shopsideber shopName={shop?.shop?.shop_name} />
//       <div className="shop-page">
//         <h4 className="page-title">อัปโหลดสินค้าใหม่</h4>

//         <form
//           className="product-form"
//           onSubmit={(e) => {
//             e.preventDefault();
//             setShowPopup(true);
//           }}
//         >
//           {/* ✅ ชื่อสินค้า */}
//           <div className="form-card">
//             <label>ชื่อสินค้า</label>
//             <input
//               type="text"
//               name="worksheet_name"
//               value={form.worksheet_name}
//               onChange={handleChange}
//               placeholder="เช่น What's the matter"
//               required
//             />
//           </div>

//           {/* ✅ คำอธิบาย */}
//           <div className="form-card">
//             <label>คำอธิบายสินค้า</label>
//             <textarea
//               name="description"
//               value={form.description}
//               onChange={handleChange}
//               placeholder="เช่น แบบฝึกหัดหน่วยการเรียนรู้ที่ 1 เรื่อง ... เหมาะสำหรับนักเรียนระดับชั้น ..."
//               rows="4"
//               required
//             />
//           </div>

//           {/* ✅ ไฟล์ตัวอย่าง + ไฟล์ใบงาน */}
//           <div className="form-card file-row">
//             <div className="file-column">
//               <label>ไฟล์ตัวอย่าง</label>
//               <div
//                 className="upload-box"
//                 onClick={() => document.getElementById("sample_file").click()}
//               >
//                 {form.sample_file ? (
//                   <div className="file-info">
//                     <span>📄 {form.sample_file.name}</span>
//                     <button
//                       type="button"
//                       className="remove-btn"
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         setForm((prev) => ({ ...prev, sample_file: null }));
//                       }}
//                     >
//                       ❌
//                     </button>
//                   </div>
//                 ) : (
//                   <div className="upload-placeholder">
//                     <span className="upload-icon">⬆️</span>
//                     <p>คลิกเพื่ออัปโหลด</p>
//                     <small>รองรับเฉพาะ PDF</small>
//                   </div>
//                 )}
//                 <input
//                   id="sample_file"
//                   type="file"
//                   name="sample_file"
//                   accept="application/pdf"
//                   onChange={handleChange}
//                   style={{ display: "none" }}
//                 />
//               </div>
//             </div>

//             <div className="file-column">
//               <label>ไฟล์ใบงาน</label>
//               <div
//                 className="upload-box"
//                 onClick={() => document.getElementById("file_name").click()}
//               >
//                 {form.file_name ? (
//                   <div className="file-info">
//                     <span>📄 {form.file_name.name}</span>
//                     <button
//                       type="button"
//                       className="remove-btn"
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         setForm((prev) => ({ ...prev, file_name: null }));
//                       }}
//                     >
//                       ❌
//                     </button>
//                   </div>
//                 ) : (
//                   <div className="upload-placeholder">
//                     <span className="upload-icon">📂</span>
//                     <p>คลิกเพื่ออัปโหลด</p>
//                     <small>รองรับเฉพาะ PDF</small>
//                   </div>
//                 )}
//                 <input
//                   id="file_name"
//                   type="file"
//                   name="file_name"
//                   accept="application/pdf"
//                   onChange={handleChange}
//                   style={{ display: "none" }}
//                 />
//               </div>
//             </div>
//           </div>

//           {/* ✅ ระดับชั้น */}
//           <div className="form-card">
//             <label>ระดับชั้น</label>
//             <div className="radio-group">
//               {grades.map((g) => (
//                 <label key={g.id} className="custom-radio">
//                   <input
//                     type="radio"
//                     name="grade"
//                     value={String(g.id)}
//                     checked={form.grade === String(g.id)}
//                     onChange={handleChange}
//                   />
//                   <span className="radiomark"></span> {g.name}
//                 </label>
//               ))}
//             </div>
//           </div>

//           {/* ✅ รายวิชา */}
//           <div className="form-card">
//             <label>รายวิชา</label>
//             <select
//               name="subject"
//               value={form.subject}
//               onChange={handleChange}
//               required
//             >
//               <option value="">เลือกวิชา</option>
//               {subjects.map((s) => (
//                 <option key={s.subject_id} value={String(s.subject_id)}>
//                   {s.subject_name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* ✅ หัวข้อ */}
//           <div className="form-card">
//             <label>หัวข้อเนื้อหา</label>
//             <div className="radio-group">
//               {topics.map((t) => (
//                 <label key={t.topic_id} className="custom-radio">
//                   <input
//                     type="radio"
//                     name="topic"
//                     value={String(t.topic_id)}
//                     checked={form.topic === String(t.topic_id)}
//                     onChange={handleChange}
//                   />
//                   <span className="radiomark"></span> {t.topic_name}
//                 </label>
//               ))}
//             </div>
//           </div>

//           {/* ✅ ราคา */}
//           <div className="form-card">
//             <label>ราคา</label>
//             <input
//               type="number"
//               name="price"
//               value={form.price}
//               onChange={handleChange}
//               placeholder="฿ 0.00"
//               step="0.01"
//               required
//             />
//           </div>

//           {/* ✅ ปุ่ม */}
//           <div className="form-actions">
//             <button
//               type="button"
//               className="cancel-btn"
//               onClick={() => navigate("/shop/product")}
//             >
//               ยกเลิก
//             </button>
//             <button type="submit" className="save-btn">
//               บันทึก
//             </button>
//           </div>
//         </form>

//         {/* Popup ยืนยัน */}
//         {showPopup && (
//           <div className="popup-overlay" onClick={() => setShowPopup(false)}>
//             <div
//               className="popup-box modern"
//               onClick={(e) => e.stopPropagation()}
//             >
//               <div className="popup-icon">
//                 <CiCircleQuestion color="#22c55e" size={80} />
//               </div>
//               <h4>ยืนยันการเพิ่มสินค้า</h4>
//               <p>
//                 คุณต้องการเพิ่มสินค้า <b>{form.worksheet_name}</b> ใช่หรือไม่?
//               </p>
//               <button
//                 onClick={confirmSubmit}
//                 className="save-btn big confirm"
//                 disabled={loading}
//               >
//                 {loading ? "กำลังบันทึก..." : "ยืนยัน"}
//               </button>
//             </div>
//           </div>
//         )}

//         {/* Popup สำเร็จ */}
//         {showSuccessPopup && (
//           <div
//             className="popup-overlay"
//             onClick={() => setShowSuccessPopup(false)}
//           >
//             <div
//               className="popup-box modern"
//               onClick={(e) => e.stopPropagation()}
//             >
//               <div className="popup-icon">
//                 <LiaCheckCircleSolid size={80} color="#22c55e" />
//               </div>
//               <h4>บันทึกข้อมูลเรียบร้อย</h4>
//               <p>ข้อมูลของคุณถูกบันทึกแล้ว และรอการตรวจสอบจากผู้ดูแล</p>
//               <button
//                 onClick={() => {
//                   setShowSuccessPopup(false);
//                   navigate("/shop/product");
//                 }}
//                 className="save-btn big success"
//               >
//                 ตกลง
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default AddProduct;
