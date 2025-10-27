import React, { useEffect, useState } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/Sidebar.css";

const Sidebar = () => {
  const [categories, setCategories] = useState([]);
  const [activeIndexes, setActiveIndexes] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:80/worky/public/api/home/subjects")
      .then((res) => {
        const formatted = groupSubjects(res.data.data);
        setCategories(formatted);
      })
      .catch((err) => {
        console.error("โหลดวิชาล้มเหลว:", err);
      });
  }, []);

  const groupSubjects = (data) => {
    const grouped = {};
    data.forEach((item) => {
      if (!grouped[item.subject_name]) {
        grouped[item.subject_name] = [];
      }
      if (item.topic_name) {
        grouped[item.subject_name].push(item.topic_name);
      }
    });

    return Object.entries(grouped).map(([title, subtopics]) => ({
      title,
      subtopics,
    }));
  };

  const toggle = (index) => {
    setActiveIndexes((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleTopicClick = (topicName) => {
    navigate(`/topic?q=${encodeURIComponent(topicName)}`);
  };

  return (
    <div className="sidebar">
      <h2>category</h2>
      {categories.map((cat, index) => {
        const isActive = activeIndexes.includes(index);
        return (
          <div key={index} className="accordion-item">
            <div className="accordion-title" onClick={() => toggle(index)}>
              {cat.title}
              <span className="icon">
                {isActive ? (
                  <FaChevronUp size={16} />
                ) : (
                  <FaChevronDown size={16} />
                )}
              </span>
            </div>
            {isActive && cat.subtopics.length > 0 && (
              <ul className="accordion-content">
                {cat.subtopics.map((sub, i) => (
                  <li
                    key={i}
                    onClick={() => handleTopicClick(sub)}
                    className="clickable-topic"
                  >
                    {sub}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Sidebar;
