document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formRegistro");
    const sendButton = document.getElementById("sendList");
    const loading = document.getElementById("loading");
    const modal = document.getElementById("modal");
    const modalMensaje = document.getElementById("modal-mensaje");
    const cerrarModal = document.getElementById("cerrar-modal");
    const descargarPDF = document.getElementById("descargarPDF");
  
    const urlSheetBest = "https://api.sheetbest.com/sheets/52d1c983-c36b-4418-ba37-bb5af9d8b906";
    let lastData = null;
  
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
  
      const estudiante = document.getElementById("estudiante").value.trim();
      const madre = document.getElementById("madre").value.trim();
      const padre = document.getElementById("padre").value.trim();
      const tutor = document.getElementById("tutor").value.trim();
  
      if (!estudiante) { alert("Seleccione un estudiante."); return; }
      if (!madre) { alert("Ingrese los datos de la madre."); return; }
      if (!padre && !tutor) { alert("Ingrese al menos el padre o tutor."); return; }
  
      loading.style.display = "flex";
      sendButton.disabled = true;
      sendButton.style.opacity = "0.6";
  
      lastData = {
        estudiante, madre, padre: padre||"No ingresado", tutor: tutor||"No ingresado",
        fecha: new Date().toLocaleString("es-BO", { timeZone: "America/La_Paz" })
      };
  
      try {
        // Enviar a Sheet.best
        const res = await fetch(urlSheetBest, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(lastData)
        });
  
        if (!res.ok) throw new Error("Error al enviar datos a Sheet.best");
  
        modalMensaje.textContent = "✅ ¡Formulario enviado correctamente!";
        modal.style.display = "flex";
        descargarPDF.style.display = "inline-block";
        form.reset();
  
      } catch (error) {
        modalMensaje.textContent = "❌ " + error.message;
        modal.style.display = "flex";
        descargarPDF.style.display = "none";
      } finally {
        loading.style.display = "none";
        sendButton.disabled = false;
        sendButton.style.opacity = "1";
      }
    });
  
    // Descargar PDF
    descargarPDF.addEventListener("click", () => {
      if (!lastData) return;
      try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        doc.setFontSize(14);
        doc.text("Registro de Padres y Tutores", 20, 20);
        doc.setFontSize(11);
        doc.text("Unidad Educativa Jupapina - Segundo de Secundaria", 20, 28);
  
        const tableBody = Object.entries(lastData).map(([key, value]) => [key, value]);
        doc.autoTable({
          startY: 40,
          head: [["Campo", "Valor"]],
          body: tableBody,
          styles: { fontSize: 10, cellPadding: 3, overflow: 'linebreak' },
          headStyles: { fillColor: [41,128,185], textColor:[255,255,255] },
          columnStyles: { 1: { cellWidth: 'auto' } },
        });
  
        doc.save(`Registro_${lastData.estudiante}.pdf`);
  
      } catch(err) {
        alert("Error al generar PDF: " + err.message);
      }
    });
  
    // Cerrar modal
    cerrarModal.addEventListener("click", () => {
      modal.style.display = "none";
    });
  });
  