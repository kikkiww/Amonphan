import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Worksheet from "../components/Worksheet";
import Sidebar from "../components/Sidebar";
import "../styles/Home.css";
import "../styles/Sidebar.css";
import { SlArrowRight } from "react-icons/sl";

export default function SearchResult() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const query = new URLSearchParams(useLocation().search).get("q");

  useEffect(() => {
    fetch(`http://localhost/worky/public/api/home/search?q=${query}`)
      .then((res) => res.json())
      .then((data) => {
        setResults(data.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [query]);

  return (
    <div className="page-layout">
      <Sidebar />
      <div className="page-content">
        <h2 className="title">
          ค้นหา <SlArrowRight size={13} /> <strong>{query}</strong>
        </h2>
        <div className="worksheet-grid">
          {loading ? (
            <p>กำลังโหลด...</p>
          ) : results.length === 0 ? (
            <p>ไม่พบข้อมูลใบงานที่ค้นหา</p>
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
