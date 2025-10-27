import React, { useEffect, useRef } from "react";
import * as pdfjsLib from "pdfjs-dist/webpack";
import "pdfjs-dist/web/pdf_viewer.css";
import "../styles/PdfPreview.css";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export default function PdfPreview({ url }) {
  const containerRef = useRef(null);
  const renderInProgress = useRef(false); // ป้องกัน render ซ้ำ

  useEffect(() => {
    const renderPdf = async () => {
      if (!url || renderInProgress.current) return; // ป้องกันซ้ำ
      renderInProgress.current = true;

      try {
        const loadingTask = pdfjsLib.getDocument(url);
        const pdf = await loadingTask.promise;

        const container = containerRef.current;
        container.innerHTML = "";

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const viewport = page.getViewport({ scale: 1.0 });

          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");
          canvas.height = viewport.height;
          canvas.width = viewport.width;

          const wrapper = document.createElement("div");
          wrapper.className = "pdf-page-wrapper";
          wrapper.setAttribute("data-page", pageNum);
          wrapper.appendChild(canvas);
          container.appendChild(wrapper);

          await page.render({ canvasContext: context, viewport }).promise;
          console.log("Rendering page:", pageNum);
        }
      } catch (err) {
        console.error("Error rendering PDF:", err);
      } finally {
        renderInProgress.current = false;
      }
    };

    renderPdf();
  }, [url]);

  return <div ref={containerRef} className="pdf-grid-container"></div>;
}
