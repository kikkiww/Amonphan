import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Worksheet from "../components/Worksheet";
import Sidebar from "../components/Sidebar";
import "../styles/Home.css";
import "../styles/Sidebar.css";
import { SlArrowRight } from "react-icons/sl";

export default function TopicResult() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const topic = new URLSearchParams(useLocation().search).get("q");

  useEffect(() => {
    fetch(`http://localhost/worky/public/api/home/topics?q=${topic}`)
      .then((res) => res.json())
      .then((data) => {
        setResults(data.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [topic]);

  return (
    <div className="page-layout">
      <Sidebar />
      <div className="page-content">
        <h2 className="title">
          หัวข้อ <SlArrowRight size={13} /> <strong>{topic}</strong>
        </h2>
        <div className="worksheet-grid">
          {loading ? (
            <p>กำลังโหลด...</p>
          ) : results.length === 0 ? (
            <p>ไม่พบใบงานในหัวข้อนี้</p>
          ) : (
            results.map((w, i) => (
              <Worksheet
                key={i}
                id={w.worksheet_id}
                title={w.worksheet_name}
                price={w.price}
                image={`http://localhost/worky/public/uploads/worksheets/${w.preview_image}`}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
