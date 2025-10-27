// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import "../../styles/admin/AdminManageStructure.css";
// import AdminSidebar from "../../components/admin/SideberAd";
// import AdminNavbar from "../../components/admin/NavberAd";

// const AdminManageStructure = () => {
//   const [grades, setGrades] = useState([]);
//   const [subjects, setSubjects] = useState([]);
//   const [topics, setTopics] = useState([]);
//   const [showModal, setShowModal] = useState(false);
//   const [addType, setAddType] = useState("grade");
//   const [addName, setAddName] = useState("");
//   const [selectedGrade, setSelectedGrade] = useState("");
//   const [selectedSubject, setSelectedSubject] = useState("");
//   const token = localStorage.getItem("token");

//   const fetchGrades = async () => {
//     try {
//       const res = await axios.get(
//         "http://localhost/worky/public/api/admin/grade/list",
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setGrades(res.data.data || []);
//     } catch (err) {
//       console.error("Failed to load grades:", err);
//     }
//   };

//   const fetchAllSubjects = async () => {
//     try {
//       const res = await axios.get(
//         "http://localhost/worky/public/api/admin/subject/list",
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setSubjects(res.data.data || []);
//     } catch (err) {
//       console.error("Failed to load subjects:", err);
//     }
//   };

//   const fetchAllTopics = async () => {
//     try {
//       const res = await axios.get(
//         "http://localhost/worky/public/api/admin/topic/list",
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setTopics(res.data.data || []);
//     } catch (err) {
//       console.error("Failed to load topics:", err);
//     }
//   };

//   useEffect(() => {
//     fetchGrades();
//     fetchAllSubjects();
//     fetchAllTopics();
//   }, []);

//   const handleAddData = async () => {
//     try {
//       if (!addName.trim()) return alert("กรุณากรอกชื่อข้อมูล");

//       let url = "";
//       let body = {};

//       if (addType === "grade") {
//         url = "http://localhost/worky/public/api/admin/grade/add";
//         body = { grade_name: addName };
//       } else if (addType === "subject") {
//         url = "http://localhost/worky/public/api/admin/subject/add";
//         body = { subject_name: addName, grade_id: selectedGrade || null };
//       } else if (addType === "topic") {
//         url = "http://localhost/worky/public/api/admin/topic/add";
//         body = {
//           topic_name: addName,
//           subject_id: selectedSubject || null,
//           grade_id: selectedGrade || null,
//         };
//       }

//       const res = await axios.post(url, body, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "application/json",
//         },
//       });

//       if (res.data.success || res.data.status === "success") {
//         alert("เพิ่มข้อมูลสำเร็จ");
//         setAddName("");
//         setShowModal(false);
//         fetchGrades();
//         fetchAllSubjects();
//         fetchAllTopics();
//       } else {
//         alert(res.data.message || "ไม่สามารถเพิ่มข้อมูลได้");
//       }
//     } catch (err) {
//       console.error("Add Error:", err);
//       alert("เกิดข้อผิดพลาดในการเพิ่มข้อมูล");
//     }
//   };

//   const combinedData = [];
//   grades.forEach((grade) => {
//     const gradeSubjects = subjects.filter((s) => s.grade_id === grade.grade_id);
//     if (gradeSubjects.length === 0) {
//       combinedData.push({
//         grade_name: grade.grade_name,
//         subject_name: "-",
//         topic_name: "-",
//       });
//     } else {
//       gradeSubjects.forEach((subject) => {
//         const subjectTopics = topics.filter(
//           (t) => t.subject_id === subject.subject_id
//         );
//         if (subjectTopics.length === 0) {
//           combinedData.push({
//             grade_name: grade.grade_name,
//             subject_name: subject.subject_name,
//             topic_name: "-",
//           });
//         } else {
//           subjectTopics.forEach((topic) => {
//             combinedData.push({
//               grade_name: grade.grade_name,
//               subject_name: subject.subject_name,
//               topic_name: topic.topic_name,
//             });
//           });
//         }
//       });
//     }
//   });

//   return (
//     <div className="admin-layout">
//       <AdminSidebar />
//       <div className="admin-content">
//         <AdminNavbar />
//         <div className="admin-main">
//           <div className="header-row">
//             <h3>รายงานโครงสร้างเนื้อหา</h3>
//             <button
//               className="btn-add-green"
//               onClick={() => setShowModal(true)}
//             >
//               + เพิ่มข้อมูลใหม่
//             </button>
//           </div>

//           <div className="content-card">
//             {combinedData.length > 0 ? (
//               <table className="styled-table">
//                 <thead>
//                   <tr>
//                     <th>ระดับชั้น</th>
//                     <th>รายวิชา</th>
//                     <th>หัวข้อเนื้อหา</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {combinedData.map((row, index) => (
//                     <tr key={index}>
//                       <td>{row.grade_name}</td>
//                       <td>{row.subject_name}</td>
//                       <td>{row.topic_name}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             ) : (
//               <p className="empty-text">ยังไม่มีข้อมูลในระบบ</p>
//             )}
//           </div>
//         </div>
//       </div>

//       {showModal && (
//         <div className="modal-overlay" onClick={() => setShowModal(false)}>
//           <div className="modal-box" onClick={(e) => e.stopPropagation()}>
//             <h3>เพิ่มข้อมูลใหม่</h3>

//             <label>ประเภทข้อมูล</label>
//             <select
//               value={addType}
//               onChange={(e) => setAddType(e.target.value)}
//             >
//               <option value="grade">ระดับชั้น</option>
//               <option value="subject">รายวิชา</option>
//               <option value="topic">หัวข้อเนื้อหา</option>
//             </select>

//             {(addType === "subject" || addType === "topic") && (
//               <>
//                 <label>เลือกระดับชั้น</label>
//                 <select
//                   value={selectedGrade}
//                   onChange={(e) => setSelectedGrade(e.target.value)}
//                 >
//                   <option value="">-- เลือก --</option>
//                   {grades.map((g) => (
//                     <option key={g.grade_id} value={g.grade_id}>
//                       {g.grade_name}
//                     </option>
//                   ))}
//                 </select>
//               </>
//             )}

//             {addType === "topic" && (
//               <>
//                 <label>เลือกรายวิชา</label>
//                 <select
//                   value={selectedSubject}
//                   onChange={(e) => setSelectedSubject(e.target.value)}
//                 >
//                   <option value="">-- เลือก --</option>
//                   {subjects.map((s) => (
//                     <option key={s.subject_id} value={s.subject_id}>
//                       {s.subject_name}
//                     </option>
//                   ))}
//                 </select>
//               </>
//             )}

//             <label>
//               ชื่อ{" "}
//               {addType === "grade"
//                 ? "ระดับชั้น"
//                 : addType === "subject"
//                 ? "รายวิชา"
//                 : "หัวข้อเนื้อหา"}
//             </label>
//             <input
//               type="text"
//               value={addName}
//               onChange={(e) => setAddName(e.target.value)}
//               placeholder="กรอกชื่อ..."
//             />

//             <div className="modal-actions">
//               <button className="btn-save" onClick={handleAddData}>
//                 บันทึก
//               </button>
//               <button
//                 className="btn-cancel"
//                 onClick={() => setShowModal(false)}
//               >
//                 ยกเลิก
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AdminManageStructure;
// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import "../../styles/admin/AdminManageStructure.css";
// import AdminSidebar from "../../components/admin/SideberAd";
// import AdminNavbar from "../../components/admin/NavberAd";

// const AdminManageStructure = () => {
//   const [grades, setGrades] = useState([]);
//   const [subjects, setSubjects] = useState([]);
//   const [topics, setTopics] = useState([]);
//   const [showModal, setShowModal] = useState(false);
//   const [editData, setEditData] = useState(null);
//   const [addType, setAddType] = useState("grade");
//   const [addName, setAddName] = useState("");
//   const [selectedGrade, setSelectedGrade] = useState("");
//   const [selectedSubject, setSelectedSubject] = useState("");
//   const token = localStorage.getItem("token");

//   // ✅ สร้าง headers ที่มี token
//   const headers = {
//     Authorization: `Bearer ${token}`,
//     "Content-Type": "application/json",
//   };

//   // ✅ โหลดข้อมูลทั้งหมด
//   const fetchGrades = async () => {
//     try {
//       const res = await axios.get(
//         "http://localhost/worky/public/api/admin/grade/list",
//         { headers }
//       );
//       setGrades(res.data.data || []);
//     } catch (err) {
//       console.error("Failed to load grades:", err);
//     }
//   };

//   const fetchAllSubjects = async () => {
//     try {
//       const res = await axios.get(
//         "http://localhost/worky/public/api/admin/subject/list",
//         { headers }
//       );
//       setSubjects(res.data.data || []);
//     } catch (err) {
//       console.error("Failed to load subjects:", err);
//     }
//   };

//   const fetchAllTopics = async () => {
//     try {
//       const res = await axios.get(
//         "http://localhost/worky/public/api/admin/topic/list",
//         { headers }
//       );
//       setTopics(res.data.data || []);
//     } catch (err) {
//       console.error("Failed to load topics:", err);
//     }
//   };

//   useEffect(() => {
//     fetchGrades();
//     fetchAllSubjects();
//     fetchAllTopics();
//   }, []);

//   // ✅ ฟังก์ชันเพิ่มข้อมูล
//   const handleAddData = async () => {
//     try {
//       if (!addName.trim()) return alert("กรุณากรอกชื่อข้อมูล");

//       let url = "";
//       let body = {};

//       if (addType === "grade") {
//         url = "http://localhost/worky/public/api/admin/grade/add";
//         body = { grade_name: addName };
//       } else if (addType === "subject") {
//         url = "http://localhost/worky/public/api/admin/subject/add";
//         body = { subject_name: addName, grade_id: selectedGrade };
//       } else if (addType === "topic") {
//         url = "http://localhost/worky/public/api/admin/topic/add";
//         body = {
//           topic_name: addName,
//           subject_id: selectedSubject,
//           grade_id: selectedGrade,
//         };
//       }
//       const res = await axios.put(url, body, {
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       if (res.data.success) {
//         alert("เพิ่มข้อมูลสำเร็จ");
//         setAddName("");
//         setShowModal(false);
//         fetchGrades();
//         fetchAllSubjects();
//         fetchAllTopics();
//       } else {
//         alert(res.data.message || "ไม่สามารถเพิ่มข้อมูลได้");
//       }
//     } catch (err) {
//       console.error("Add Error:", err);
//       alert("เกิดข้อผิดพลาดในการเพิ่มข้อมูล");
//     }
//   };

//   // ✅ ฟังก์ชันแก้ไขข้อมูล
//   const handleEdit = async () => {
//     try {
//       const { type, id, name, grade_id, subject_id } = editData;
//       const url = `http://localhost/worky/public/api/admin/${type}/update/${id}`;
//       let body = {};

//       if (type === "grade") {
//         if (!grade_id) return alert("กรุณาเลือกระดับชั้นที่ต้องการแก้ไข");
//         if (!name.trim()) return alert("กรุณากรอกชื่อใหม่ของระดับชั้น");
//         body = { grade_name: name };
//       } else if (type === "subject") {
//         if (!grade_id) return alert("กรุณาเลือกระดับชั้น");
//         if (!name.trim()) return alert("กรุณากรอกชื่อรายวิชา");
//         body = { subject_name: name, grade_id };
//       } else if (type === "topic") {
//         if (!grade_id || !subject_id)
//           return alert("กรุณาเลือกระดับชั้นและรายวิชา");
//         if (!name.trim()) return alert("กรุณากรอกชื่อหัวข้อเนื้อหา");
//         body = { topic_name: name, subject_id, grade_id };
//       }

//       const res = await axios.put(url, body, {
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       if (res.data.success) {
//         alert("แก้ไขข้อมูลสำเร็จ");
//         setEditData(null);
//         fetchGrades();
//         fetchAllSubjects();
//         fetchAllTopics();
//       } else {
//         alert(res.data.message || "ไม่สามารถแก้ไขข้อมูลได้");
//       }
//     } catch (err) {
//       console.error("❌ Edit Error:", err.response || err);
//       if (err.response?.status === 401) {
//         alert("Session หมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง");
//         localStorage.removeItem("token");
//         window.location.href = "/signin";
//       } else {
//         alert("เกิดข้อผิดพลาดในการแก้ไขข้อมูล");
//       }
//     }
//   };

//   // ✅ ฟังก์ชันลบข้อมูล
//   const handleDelete = async (type, id) => {
//     if (!window.confirm("ต้องการลบข้อมูลนี้หรือไม่?")) return;
//     try {
//       const url = `http://localhost/worky/public/api/admin/${type}/delete/${id}`;
//       const res = await axios.delete(url, { headers });

//       if (res.data.success) {
//         alert("ลบข้อมูลสำเร็จ");
//         fetchGrades();
//         fetchAllSubjects();
//         fetchAllTopics();
//       } else {
//         alert(res.data.message || "ไม่สามารถลบข้อมูลได้");
//       }
//     } catch (err) {
//       console.error("Delete Error:", err);
//       alert("เกิดข้อผิดพลาดในการลบข้อมูล");
//     }
//   };

//   // ✅ รวมข้อมูลเพื่อแสดงในตาราง
//   const combinedData = [];
//   grades.forEach((grade) => {
//     const gradeSubjects = subjects.filter((s) => s.grade_id === grade.grade_id);
//     if (gradeSubjects.length === 0) {
//       combinedData.push({
//         grade_name: grade.grade_name,
//         subject_name: "-",
//         topic_name: "-",
//         type: "grade",
//         id: grade.grade_id,
//       });
//     } else {
//       gradeSubjects.forEach((subject) => {
//         const subjectTopics = topics.filter(
//           (t) => t.subject_id === subject.subject_id
//         );
//         if (subjectTopics.length === 0) {
//           combinedData.push({
//             grade_name: grade.grade_name,
//             subject_name: subject.subject_name,
//             topic_name: "-",
//             type: "subject",
//             id: subject.subject_id,
//             grade_id: subject.grade_id,
//           });
//         } else {
//           subjectTopics.forEach((topic) => {
//             combinedData.push({
//               grade_name: grade.grade_name,
//               subject_name: subject.subject_name,
//               topic_name: topic.topic_name,
//               type: "topic",
//               id: topic.topic_id,
//               grade_id: topic.grade_id,
//               subject_id: topic.subject_id,
//             });
//           });
//         }
//       });
//     }
//   });

//   return (
//     <div className="admin-layout">
//       <AdminSidebar />
//       <div className="admin-content">
//         <AdminNavbar />
//         <div className="admin-main">
//           <div className="header-row">
//             <h3>รายงานโครงสร้างเนื้อหา</h3>
//             <button
//               className="btn-add-green"
//               onClick={() => setShowModal(true)}
//             >
//               + เพิ่มข้อมูลใหม่
//             </button>
//           </div>

//           <div className="content-card">
//             {combinedData.length > 0 ? (
//               <table className="styled-table">
//                 <thead>
//                   <tr>
//                     <th>ระดับชั้น</th>
//                     <th>รายวิชา</th>
//                     <th>หัวข้อเนื้อหา</th>
//                     <th>การจัดการ</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {combinedData.map((row, index) => (
//                     <tr key={index}>
//                       <td>{row.grade_name}</td>
//                       <td>{row.subject_name}</td>
//                       <td>{row.topic_name}</td>
//                       <td>
//                         <button
//                           className="btn-edit"
//                           onClick={() =>
//                             setEditData({
//                               type: row.type,
//                               id: row.id,
//                               name:
//                                 row.topic_name !== "-"
//                                   ? row.topic_name
//                                   : row.subject_name !== "-"
//                                   ? row.subject_name
//                                   : row.grade_name,
//                               grade_id: row.grade_id,
//                               subject_id: row.subject_id,
//                             })
//                           }
//                         >
//                           ✏️
//                         </button>
//                         <button
//                           className="btn-delete"
//                           onClick={() => handleDelete(row.type, row.id)}
//                         >
//                           🗑️
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             ) : (
//               <p className="empty-text">ยังไม่มีข้อมูลในระบบ</p>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* ✅ Modal เพิ่มข้อมูล */}
//       {showModal && (
//         <div className="modal-overlay" onClick={() => setShowModal(false)}>
//           <div className="modal-box" onClick={(e) => e.stopPropagation()}>
//             <h3>เพิ่มข้อมูลใหม่</h3>

//             <label>ประเภทข้อมูล</label>
//             <select
//               value={addType}
//               onChange={(e) => setAddType(e.target.value)}
//             >
//               <option value="grade">ระดับชั้น</option>
//               <option value="subject">รายวิชา</option>
//               <option value="topic">หัวข้อเนื้อหา</option>
//             </select>

//             {(addType === "subject" || addType === "topic") && (
//               <>
//                 <label>เลือกระดับชั้น</label>
//                 <select
//                   value={selectedGrade}
//                   onChange={(e) => setSelectedGrade(e.target.value)}
//                 >
//                   <option value="">-- เลือก --</option>
//                   {grades.map((g) => (
//                     <option key={g.grade_id} value={g.grade_id}>
//                       {g.grade_name}
//                     </option>
//                   ))}
//                 </select>
//               </>
//             )}

//             {addType === "topic" && (
//               <>
//                 <label>เลือกรายวิชา</label>
//                 <select
//                   value={selectedSubject}
//                   onChange={(e) => setSelectedSubject(e.target.value)}
//                 >
//                   <option value="">-- เลือก --</option>
//                   {subjects.map((s) => (
//                     <option key={s.subject_id} value={s.subject_id}>
//                       {s.subject_name}
//                     </option>
//                   ))}
//                 </select>
//               </>
//             )}

//             <label>ชื่อ</label>
//             <input
//               type="text"
//               value={addName}
//               onChange={(e) => setAddName(e.target.value)}
//               placeholder="กรอกชื่อ..."
//             />

//             <div className="modal-actions">
//               <button className="btn-save" onClick={handleAddData}>
//                 บันทึก
//               </button>
//               <button
//                 className="btn-cancel"
//                 onClick={() => setShowModal(false)}
//               >
//                 ยกเลิก
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ✅ Modal แก้ไขข้อมูล */}
//       {editData && (
//         <div className="modal-overlay" onClick={() => setEditData(null)}>
//           <div className="modal-box" onClick={(e) => e.stopPropagation()}>
//             <h3>แก้ไขข้อมูล</h3>

//             {/* ✅ เลือกประเภทข้อมูล */}
//             <label>ประเภทข้อมูล</label>
//             <select
//               value={editData.type}
//               onChange={(e) =>
//                 setEditData({
//                   ...editData,
//                   type: e.target.value,
//                   grade_id: "",
//                   subject_id: "",
//                   name: "",
//                 })
//               }
//             >
//               <option value="grade">ระดับชั้น</option>
//               <option value="subject">รายวิชา</option>
//               <option value="topic">หัวข้อเนื้อหา</option>
//             </select>

//             {/* ✅ เฉพาะ subject/topic ให้เลือกระดับชั้น */}
//             {(editData.type === "subject" || editData.type === "topic") && (
//               <>
//                 <label>เลือกระดับชั้น</label>
//                 <select
//                   value={editData.grade_id || ""}
//                   onChange={(e) =>
//                     setEditData({ ...editData, grade_id: e.target.value })
//                   }
//                 >
//                   <option value="">-- เลือก --</option>
//                   {grades.map((g) => (
//                     <option key={g.grade_id} value={g.grade_id}>
//                       {g.grade_name}
//                     </option>
//                   ))}
//                 </select>
//               </>
//             )}

//             {/* ✅ เฉพาะ topic ให้เลือกรายวิชา */}
//             {editData.type === "topic" && (
//               <>
//                 <label>เลือกรายวิชา</label>
//                 <select
//                   value={editData.subject_id || ""}
//                   onChange={(e) =>
//                     setEditData({ ...editData, subject_id: e.target.value })
//                   }
//                 >
//                   <option value="">-- เลือก --</option>
//                   {subjects.map((s) => (
//                     <option key={s.subject_id} value={s.subject_id}>
//                       {s.subject_name}
//                     </option>
//                   ))}
//                 </select>
//               </>
//             )}

//             {/* ✅ ถ้าเป็นระดับชั้น */}
//             {editData.type === "grade" && (
//               <>
//                 <label>เลือกระดับชั้นที่ต้องการแก้ไข</label>
//                 <select
//                   value={editData.grade_id || ""}
//                   onChange={(e) => {
//                     const selected = grades.find(
//                       (g) => g.grade_id == e.target.value
//                     );
//                     setEditData({
//                       ...editData,
//                       grade_id: e.target.value,
//                       name: selected?.grade_name || "",
//                     });
//                   }}
//                 >
//                   <option value="">-- เลือก --</option>
//                   {grades.map((g) => (
//                     <option key={g.grade_id} value={g.grade_id}>
//                       {g.grade_name}
//                     </option>
//                   ))}
//                 </select>

//                 {/* ✅ Preview ระดับชั้นที่เลือก */}
//                 {editData.grade_id && (
//                   <div
//                     style={{
//                       background: "#f8f9fa",
//                       borderRadius: "8px",
//                       padding: "10px",
//                       marginTop: "10px",
//                       fontSize: "14px",
//                       color: "#333",
//                     }}
//                   >
//                     <strong>ระดับชั้นปัจจุบัน:</strong>{" "}
//                     {
//                       grades.find((g) => g.grade_id == editData.grade_id)
//                         ?.grade_name
//                     }
//                   </div>
//                 )}

//                 {/* ✅ ช่องกรอกชื่อใหม่ */}
//                 <label>ชื่อใหม่ของระดับชั้น</label>
//                 <input
//                   type="text"
//                   value={editData.name}
//                   onChange={(e) =>
//                     setEditData({ ...editData, name: e.target.value })
//                   }
//                   placeholder="เช่น ป.1 (ปรับปรุง)"
//                 />
//               </>
//             )}

//             {/* ✅ ถ้าเป็นรายวิชาหรือหัวข้อเนื้อหา */}
//             {(editData.type === "subject" || editData.type === "topic") && (
//               <>
//                 <label>
//                   ชื่อ{" "}
//                   {editData.type === "subject"
//                     ? "รายวิชา"
//                     : editData.type === "topic"
//                     ? "หัวข้อเนื้อหา"
//                     : ""}
//                 </label>
//                 <input
//                   type="text"
//                   value={editData.name}
//                   onChange={(e) =>
//                     setEditData({ ...editData, name: e.target.value })
//                   }
//                   placeholder="กรอกชื่อ..."
//                 />
//               </>
//             )}

//             <div className="modal-actions">
//               <button className="btn-save" onClick={handleEdit}>
//                 บันทึก
//               </button>
//               <button className="btn-cancel" onClick={() => setEditData(null)}>
//                 ยกเลิก
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AdminManageStructure;
// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import "../../styles/admin/AdminManageStructure.css";
// import AdminSidebar from "../../components/admin/SideberAd";
// import AdminNavbar from "../../components/admin/NavberAd";

// const AdminManageStructure = () => {
//   const [activeTab, setActiveTab] = useState(1);
//   const [grades, setGrades] = useState([]);
//   const [subjects, setSubjects] = useState([]);
//   const [topics, setTopics] = useState([]);
//   const [selectedGrade, setSelectedGrade] = useState("");
//   const [selectedSubject, setSelectedSubject] = useState("");
//   const [showModal, setShowModal] = useState(false);
//   const [addType, setAddType] = useState("grade");
//   const [addName, setAddName] = useState("");
//   const token = localStorage.getItem("token");

//   // ✅ โหลดข้อมูลทั้งหมด
//   const fetchGrades = async () => {
//     try {
//       const res = await axios.get(
//         "http://localhost/worky/public/api/admin/grade/list",
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setGrades(res.data.data || []);
//     } catch (err) {
//       console.error("Failed to load grades:", err);
//     }
//   };

//   const fetchAllSubjects = async () => {
//     try {
//       const res = await axios.get(
//         "http://localhost/worky/public/api/admin/subject/list",
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setSubjects(res.data.data || []);
//     } catch (err) {
//       console.error("Failed to load subjects:", err);
//     }
//   };

//   const fetchAllTopics = async () => {
//     try {
//       const res = await axios.get(
//         "http://localhost/worky/public/api/admin/topic/list",
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setTopics(res.data.data || []);
//     } catch (err) {
//       console.error("Failed to load topics:", err);
//     }
//   };

//   useEffect(() => {
//     fetchGrades();
//     fetchAllSubjects();
//     fetchAllTopics();
//   }, []);

//   // ✅ ฟังก์ชันเพิ่มข้อมูลใหม่
//   const handleAddData = async () => {
//     try {
//       if (!addName.trim()) return alert("กรุณากรอกชื่อข้อมูล");

//       let url = "";
//       let body = {};

//       if (addType === "grade") {
//         url = "http://localhost/worky/public/api/admin/grade/add";
//         body = { grade_name: addName };
//       } else if (addType === "subject") {
//         url = "http://localhost/worky/public/api/admin/subject/add";
//         body = {
//           subject_name: addName,
//           grade_id: selectedGrade || null,
//         };
//       } else if (addType === "topic") {
//         url = "http://localhost/worky/public/api/admin/topic/add";
//         body = {
//           topic_name: addName,
//           subject_id: selectedSubject || null,
//           grade_id: selectedGrade || null,
//         };
//       }

//       const res = await axios.post(url, body, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "application/json",
//         },
//       });

//       if (res.data.success || res.data.status === "success") {
//         alert("เพิ่มข้อมูลสำเร็จ");
//         setAddName("");
//         setShowModal(false);
//         fetchGrades();
//         fetchAllSubjects();
//         fetchAllTopics();
//       } else {
//         alert(res.data.message || "ไม่สามารถเพิ่มข้อมูลได้");
//       }
//     } catch (err) {
//       console.error("Add Error:", err);
//       alert("เกิดข้อผิดพลาดในการเพิ่มข้อมูล");
//     }
//   };

//   return (
//     <div className="admin-layout">
//       <AdminSidebar />
//       <div className="admin-content">
//         <AdminNavbar />
//         <div className="admin-main">
//           {/* Header */}
//           <div className="header-row">
//             <h3>จัดการข้อมูลโครงสร้างเนื้อหา</h3>
//             <button className="btn-add" onClick={() => setShowModal(true)}>
//               เพิ่มข้อมูลใหม่
//             </button>
//           </div>

//           {/* Tabs */}
//           <div className="order-tabs">
//             {[
//               { id: 1, label: "ระดับชั้น" },
//               { id: 2, label: "รายวิชา" },
//               { id: 3, label: "หัวข้อเนื้อหา" },
//             ].map((tab) => (
//               <button
//                 key={tab.id}
//                 className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
//                 onClick={() => setActiveTab(tab.id)}
//               >
//                 {tab.label}
//               </button>
//             ))}
//           </div>

//           {/* Tab Content */}
//           <div className="tab-content">
//             {/* ✅ แท็บ 1: ระดับชั้น */}
//             {activeTab === 1 && (
//               <div className="content-box">
//                 <h4>รายการระดับชั้น</h4>
//                 {grades.length > 0 ? (
//                   <ul className="simple-list">
//                     {grades.map((grade) => (
//                       <li key={grade.grade_id}>{grade.grade_name}</li>
//                     ))}
//                   </ul>
//                 ) : (
//                   <p className="empty-text">ยังไม่มีระดับชั้น</p>
//                 )}
//               </div>
//             )}

//             {/* ✅ แท็บ 2: รายวิชา */}
//             {activeTab === 2 && (
//               <div className="content-box">
//                 <h4>รายการรายวิชา</h4>
//                 {subjects.length > 0 ? (
//                   <ul className="simple-list">
//                     {subjects.map((s) => (
//                       <li key={s.subject_id}>
//                         {s.subject_name}
//                         {s.grade_name && (
//                           <span className="gray-text">
//                             {" "}
//                             (ระดับ: {s.grade_name})
//                           </span>
//                         )}
//                       </li>
//                     ))}
//                   </ul>
//                 ) : (
//                   <p className="empty-text">ยังไม่มีรายวิชา</p>
//                 )}
//               </div>
//             )}

//             {/* ✅ แท็บ 3: หัวข้อเนื้อหา */}
//             {activeTab === 3 && (
//               <div className="content-box">
//                 <h4>รายการหัวข้อเนื้อหา</h4>
//                 {topics.length > 0 ? (
//                   <ul className="simple-list">
//                     {topics.map((t) => (
//                       <li key={t.topic_id}>
//                         {t.topic_name}
//                         {(t.subject_name || t.grade_name) && (
//                           <span className="gray-text">
//                             {" "}
//                             ({t.subject_name || "ไม่ทราบรายวิชา"})
//                           </span>
//                         )}
//                       </li>
//                     ))}
//                   </ul>
//                 ) : (
//                   <p className="empty-text">ยังไม่มีหัวข้อเนื้อหา</p>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* ✅ Modal เพิ่มข้อมูล */}
//       {showModal && (
//         <div className="modal-overlay" onClick={() => setShowModal(false)}>
//           <div className="modal-box" onClick={(e) => e.stopPropagation()}>
//             <h3>เพิ่มข้อมูลใหม่</h3>

//             <label>ประเภทข้อมูล</label>
//             <select
//               value={addType}
//               onChange={(e) => setAddType(e.target.value)}
//             >
//               <option value="grade">ระดับชั้น</option>
//               <option value="subject">รายวิชา</option>
//               <option value="topic">หัวข้อเนื้อหา</option>
//             </select>

//             {(addType === "subject" || addType === "topic") && (
//               <>
//                 <label>เลือกระดับชั้น</label>
//                 <select
//                   value={selectedGrade}
//                   onChange={(e) => setSelectedGrade(e.target.value)}
//                 >
//                   <option value="">-- เลือก --</option>
//                   {grades.map((g) => (
//                     <option key={g.grade_id} value={g.grade_id}>
//                       {g.grade_name}
//                     </option>
//                   ))}
//                 </select>
//               </>
//             )}

//             {addType === "topic" && (
//               <>
//                 <label>เลือกรายวิชา</label>
//                 <select
//                   value={selectedSubject}
//                   onChange={(e) => setSelectedSubject(e.target.value)}
//                 >
//                   <option value="">-- เลือก --</option>
//                   {subjects.map((s) => (
//                     <option key={s.subject_id} value={s.subject_id}>
//                       {s.subject_name}
//                     </option>
//                   ))}
//                 </select>
//               </>
//             )}

//             <label>
//               ชื่อ{" "}
//               {addType === "grade"
//                 ? "ระดับชั้น"
//                 : addType === "subject"
//                 ? "รายวิชา"
//                 : "หัวข้อเนื้อหา"}
//             </label>
//             <input
//               type="text"
//               value={addName}
//               onChange={(e) => setAddName(e.target.value)}
//               placeholder="กรอกชื่อ..."
//             />

//             <div className="modal-actions">
//               <button className="btn-save" onClick={handleAddData}>
//                 บันทึก
//               </button>
//               <button
//                 className="btn-cancel"
//                 onClick={() => setShowModal(false)}
//               >
//                 ยกเลิก
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AdminManageStructure;
import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import "../../styles/admin/AdminManageStructure.css";
import AdminSidebar from "../../components/admin/SideberAd";
import AdminNavbar from "../../components/admin/NavberAd";
import { FaEdit, FaTrash } from "react-icons/fa";

const AdminManageStructure = () => {
  const [activeTab, setActiveTab] = useState(1);
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [addType, setAddType] = useState("grade");
  const [addName, setAddName] = useState("");
  const [editType, setEditType] = useState("");
  const [editId, setEditId] = useState(null);
  const [selectedGrade, setSelectedGrade] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const token = localStorage.getItem("token");

  // ✅ โหลดข้อมูลจาก API
  const fetchGrades = async () => {
    try {
      const res = await axios.get(
        "http://localhost/worky/public/api/admin/grade/list",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setGrades(res.data.data || []);
    } catch (err) {
      Swal.fire("เกิดข้อผิดพลาด", "โหลดข้อมูลระดับชั้นไม่สำเร็จ", "error"), err;
    }
  };

  const fetchSubjects = async () => {
    try {
      const res = await axios.get(
        "http://localhost/worky/public/api/admin/subject/list",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSubjects(res.data.data || []);
    } catch (err) {
      Swal.fire("เกิดข้อผิดพลาด", "โหลดข้อมูลรายวิชาไม่สำเร็จ", "error"), err;
    }
  };

  const fetchTopics = async () => {
    try {
      const res = await axios.get(
        "http://localhost/worky/public/api/admin/topic/list",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTopics(res.data.data || []);
    } catch (err) {
      Swal.fire("เกิดข้อผิดพลาด", "โหลดข้อมูลหัวข้อไม่สำเร็จ", "error"), err;
    }
  };

  useEffect(() => {
    fetchGrades();
    fetchSubjects();
    fetchTopics();
  }, []);

  useEffect(() => {
    if (selectedGrade && (addType === "topic" || editType === "topic")) {
      const fetchSubjectsByGrade = async () => {
        try {
          const res = await axios.get(
            `http://localhost/worky/public/api/admin/subject/${selectedGrade}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setSubjects(res.data.data || []);
        } catch (err) {
          Swal.fire(
            "เกิดข้อผิดพลาด",
            "โหลดรายวิชาตามระดับชั้นล้มเหลว",
            "error"
          );
          console.error(err);
        }
      };
      fetchSubjectsByGrade();
    } else if (!selectedGrade) {
      setSubjects([]);
    }
  }, [selectedGrade, addType, editType]);

  // เพิ่มข้อมูล
  const handleAddData = async () => {
    if (!addName.trim())
      return Swal.fire("แจ้งเตือน", "กรุณากรอกชื่อข้อมูล", "warning");

    try {
      let url = "";
      let body = {};

      if (addType === "grade") {
        url = "http://localhost/worky/public/api/admin/grade/add";
        body = { grade_name: addName };
      } else if (addType === "subject") {
        url = "http://localhost/worky/public/api/admin/subject/add";
        body = { subject_name: addName, grade_id: selectedGrade };
      } else if (addType === "topic") {
        url = "http://localhost/worky/public/api/admin/topic/add";
        body = {
          topic_name: addName,
          subject_id: selectedSubject,
          grade_id: selectedGrade,
        };
      }

      const res = await axios.post(url, body, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.data.success || res.data.status === "success") {
        Swal.fire("สำเร็จ", "เพิ่มข้อมูลเรียบร้อยแล้ว", "success");
        setAddName("");
        setSelectedGrade("");
        setSelectedSubject("");
        setShowModal(false);
        fetchGrades();
        fetchSubjects();
        fetchTopics();
      } else {
        Swal.fire(
          "ผิดพลาด",
          res.data.message || "ไม่สามารถเพิ่มข้อมูลได้",
          "error"
        );
      }
    } catch (err) {
      Swal.fire("ผิดพลาด", "เกิดข้อผิดพลาดในการเพิ่มข้อมูล", "error"), err;
    }
  };

  // ✅ เปิด modal แก้ไข
  const handleEdit = (type, item) => {
    setEditType(type);
    setEditId(item.grade_id || item.subject_id || item.topic_id || null);

    if (type === "grade") {
      setAddName(item.grade_name || "");
    } else if (type === "subject") {
      setAddName(item.subject_name || "");
      setSelectedGrade(item.grade_id || "");
    } else if (type === "topic") {
      setAddName(item.topic_name || "");
      setSelectedGrade(item.grade_id || "");
      setSelectedSubject(item.subject_id || "");
    }

    setShowEditModal(true);
  };

  // ฟังก์ชันแก้ไขข้อมูล
  const handleUpdateData = async () => {
    if (!addName.trim())
      return Swal.fire("แจ้งเตือน", "กรุณากรอกชื่อใหม่", "warning");
    if (!editType || !editId)
      return Swal.fire("ผิดพลาด", "ไม่พบข้อมูลที่ต้องการแก้ไข", "error");

    try {
      let url = "";
      let body = {};

      if (editType === "grade") {
        url = `http://localhost/worky/public/api/admin/grade/update/${editId}`;
        body = { grade_name: addName };
      } else if (editType === "subject") {
        url = `http://localhost/worky/public/api/admin/subject/update/${editId}`;
        body = { subject_name: addName, grade_id: selectedGrade };
      } else if (editType === "topic") {
        url = `http://localhost/worky/public/api/admin/topic/update/${editId}`;
        body = {
          topic_name: addName,
          subject_id: selectedSubject,
          grade_id: selectedGrade,
        };
      }

      const res = await axios.put(url, body, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.data.success || res.data.status === "success") {
        Swal.fire("สำเร็จ", "แก้ไขข้อมูลเรียบร้อยแล้ว", "success");
        setShowEditModal(false);
        setAddName("");
        setSelectedGrade("");
        setSelectedSubject("");
        fetchGrades();
        fetchSubjects();
        fetchTopics();
      } else {
        Swal.fire(
          "ผิดพลาด",
          res.data.message || "ไม่สามารถแก้ไขข้อมูลได้",
          "error"
        );
      }
    } catch (err) {
      Swal.fire("ผิดพลาด", "เกิดข้อผิดพลาดในการแก้ไขข้อมูล", "error"), err;
    }
  };

  // ✅ ลบข้อมูล
  const handleDelete = async (type, id) => {
    const result = await Swal.fire({
      title: "ยืนยันการลบข้อมูล?",
      text: "การลบนี้ไม่สามารถย้อนกลับได้",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e74c3c",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "ลบข้อมูล",
      cancelButtonText: "ยกเลิก",
    });

    if (!result.isConfirmed) return;

    try {
      let url = "";

      if (type === "grade")
        url = `http://localhost/worky/public/api/admin/grade/delete/${id}`;
      else if (type === "subject")
        url = `http://localhost/worky/public/api/admin/subject/delete/${id}`;
      else if (type === "topic")
        url = `http://localhost/worky/public/api/admin/topic/delete/${id}`;

      const res = await axios.delete(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success || res.data.status === "success") {
        Swal.fire("สำเร็จ", "ลบข้อมูลเรียบร้อยแล้ว", "success");
        fetchGrades();
        fetchSubjects();
        fetchTopics();
      } else {
        Swal.fire(
          "ผิดพลาด",
          res.data.message || "ไม่สามารถลบข้อมูลได้",
          "error"
        );
      }
    } catch (err) {
      Swal.fire("ผิดพลาด", "เกิดข้อผิดพลาดในการลบข้อมูล", "error"), err;
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        <div className="admin-main">
          {/* Header */}
          <div className="header-row">
            <h3>จัดการข้อมูลระดับชั้น / รายวิชา / หัวข้อ</h3>
            <button
              className="btn-add-green"
              onClick={() => setShowModal(true)}
            >
              + เพิ่มข้อมูลใหม่
            </button>
          </div>

          {/* Tabs */}
          <div className="order-tabs" style={{ marginBottom: "20px" }}>
            {[
              { id: 1, label: "ระดับชั้น" },
              { id: 2, label: "รายวิชา" },
              { id: 3, label: "หัวข้อเนื้อหา" },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ตารางระดับชั้น */}
          {activeTab === 1 && (
            <div className="content-card">
              <h4>รายการระดับชั้น</h4>
              {grades.length > 0 ? (
                <table className="styled-table">
                  <thead>
                    <tr>
                      <th>ลำดับ</th>
                      <th>ชื่อระดับชั้น</th>
                      <th>จัดการ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grades.map((grade, index) => (
                      <tr key={grade.grade_id}>
                        <td>{index + 1}</td>
                        <td>{grade.grade_name}</td>
                        <td>
                          <button
                            className="btn-edit"
                            onClick={() => handleEdit("grade", grade)}
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="btn-delete"
                            onClick={() =>
                              handleDelete("grade", grade.grade_id)
                            }
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="empty-text">ยังไม่มีระดับชั้น</p>
              )}
            </div>
          )}

          {/* ตารางรายวิชา */}
          {activeTab === 2 && (
            <div className="content-card">
              <h4>รายการรายวิชา</h4>
              {subjects.length > 0 ? (
                <table className="styled-table">
                  <thead>
                    <tr>
                      <th>ลำดับ</th>
                      <th>ชื่อรายวิชา</th>
                      <th>ระดับชั้น</th>
                      <th>จัดการ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((s, index) => (
                      <tr key={s.subject_id}>
                        <td>{index + 1}</td>
                        <td>{s.subject_name}</td>
                        <td>{s.grade_name || "ไม่ระบุ"}</td>
                        <td>
                          <button
                            className="btn-edit"
                            onClick={() => handleEdit("subject", s)}
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="btn-delete"
                            onClick={() =>
                              handleDelete("subject", s.subject_id)
                            }
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="empty-text">ยังไม่มีรายวิชา</p>
              )}
            </div>
          )}

          {/* ตารางหัวข้อเนื้อหา */}
          {activeTab === 3 && (
            <div className="content-card">
              <h4>รายการหัวข้อเนื้อหา</h4>
              {topics.length > 0 ? (
                <table className="styled-table">
                  <thead>
                    <tr>
                      <th>ลำดับ</th>
                      <th>ชื่อหัวข้อ</th>
                      <th>รายวิชา</th>
                      <th>ระดับชั้น</th>
                      <th>จัดการ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topics.map((t, index) => (
                      <tr key={t.topic_id}>
                        <td>{index + 1}</td>
                        <td>{t.topic_name}</td>
                        <td>{t.subject_name || "ไม่ระบุ"}</td>
                        <td>{t.grade_name || "ไม่ระบุ"}</td>
                        <td>
                          <button
                            className="btn-edit"
                            onClick={() => handleEdit("topic", t)}
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="btn-delete"
                            onClick={() => handleDelete("topic", t.topic_id)}
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="empty-text">ยังไม่มีหัวข้อเนื้อหา</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ✅ Modal เพิ่มข้อมูล */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>เพิ่มข้อมูลใหม่</h3>
            <label>ประเภทข้อมูล</label>
            <select
              value={addType}
              onChange={(e) => setAddType(e.target.value)}
            >
              <option value="grade">ระดับชั้น</option>
              <option value="subject">รายวิชา</option>
              <option value="topic">หัวข้อเนื้อหา</option>
            </select>

            {(addType === "subject" || addType === "topic") && (
              <>
                <label>เลือกระดับชั้น</label>
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value)}
                >
                  <option value="">-- เลือก --</option>
                  {grades.map((g) => (
                    <option key={g.grade_id} value={g.grade_id}>
                      {g.grade_name}
                    </option>
                  ))}
                </select>
              </>
            )}

            {addType === "topic" && (
              <>
                <label>เลือกรายวิชา</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                >
                  <option value="">-- เลือก --</option>
                  {subjects.map((s) => (
                    <option key={s.subject_id} value={s.subject_id}>
                      {s.subject_name}
                    </option>
                  ))}
                </select>
              </>
            )}

            <label>ชื่อ</label>
            <input
              type="text"
              value={addName}
              onChange={(e) => setAddName(e.target.value)}
              placeholder="กรอกชื่อ..."
            />

            <div className="modal-actions">
              <button className="btn-save" onClick={handleAddData}>
                บันทึก
              </button>
              <button
                className="btn-cancel"
                onClick={() => setShowModal(false)}
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Modal แก้ไขข้อมูล */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>แก้ไขข้อมูล</h3>

            <label>ประเภทข้อมูล</label>
            <select value={editType} disabled>
              <option value="grade">ระดับชั้น</option>
              <option value="subject">รายวิชา</option>
              <option value="topic">หัวข้อเนื้อหา</option>
            </select>

            {(editType === "subject" || editType === "topic") && (
              <>
                <label>เลือกระดับชั้น</label>
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value)}
                >
                  <option value="">-- เลือก --</option>
                  {grades.map((g) => (
                    <option key={g.grade_id} value={g.grade_id}>
                      {g.grade_name}
                    </option>
                  ))}
                </select>
              </>
            )}

            {editType === "topic" && (
              <>
                <label>เลือกรายวิชา</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  disabled={!selectedGrade}
                >
                  <option value="">-- เลือก --</option>
                  {subjects.map((s) => (
                    <option key={s.subject_id} value={s.subject_id}>
                      {s.subject_name}
                    </option>
                  ))}
                </select>
              </>
            )}

            <label>ชื่อ</label>
            <input
              type="text"
              value={addName}
              onChange={(e) => setAddName(e.target.value)}
              placeholder="กรอกชื่อใหม่..."
            />

            <div className="modal-actions">
              <button className="btn-save" onClick={handleUpdateData}>
                บันทึกการแก้ไข
              </button>
              <button
                className="btn-cancel"
                onClick={() => setShowEditModal(false)}
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManageStructure;
