import './App.css';
import React, { useState, useRef, useEffect } from "react";

function App() {
  const [photos, setPhotos] = useState([]);
  const [image, setImage] = useState(null); 
  const [filter, setFilter] = useState("none");
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    let stream;
    const getCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
      }
    };
    getCamera();
    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, []);

  const capturePhoto = () => {
    if (!videoRef.current || videoRef.current.readyState < 2) {
      alert("Camera not ready!");
      return;
    }
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = 360;
    canvas.height = 270;
    ctx.filter = filter;
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

    const newPhoto = canvas.toDataURL("image/png");
    setPhotos(prev => [...prev, newPhoto].slice(-3)); // max 3 photos
  };

  const downloadStrip = () => {
    if (!photos.length) return;
    const stripCanvas = document.createElement("canvas");
    const ctx = stripCanvas.getContext("2d");
    stripCanvas.width = 360;
    stripCanvas.height = 270 * photos.length;

    photos.forEach((photo, index) => {
      const img = new Image();
      img.src = photo;
      img.onload = () => {
        ctx.drawImage(img, 0, index * 270, 360, 270);
        if (index === photos.length - 1) {
          const link = document.createElement("a");
          link.download = "photobooth-strip.png";
          link.href = stripCanvas.toDataURL();
          link.click();
        }
      };
    });
  };

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      canvas.width = 360;
      canvas.height = 270;
      ctx.filter = filter;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      setImage(canvas.toDataURL("image/png"));
      setPhotos([]); 
    };
  };

  const resetPhotos = () => setPhotos([]);

  return (
    <div className="app-container">
      <header>
        <h1>📸 Photo Booth</h1>
      </header>

      <div className="camera-section">
        
        <div className="video-container">
          {!image && photos.length === 0 && <video ref={videoRef}></video>}
          {image && <img src={image} alt="" style={{ filter }} />}
          {photos.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column" }}>
              {photos.map((photo, idx) => (
                <img key={idx} src={photo} alt="" style={{ filter, marginBottom: "5px" }} />
              ))}
            </div>
          )}
        </div>

        <canvas ref={canvasRef} style={{ display: "none" }}></canvas>

        <div className="controls">
          {!image && (
            <>
              <button onClick={capturePhoto} className="btn" disabled={photos.length >= 3}>
                📷 Capture
              </button>
              <button
                className="btn"
                onClick={() => document.getElementById("fileInput").click()}
              >
                📂 Upload Image
              </button>

              <input
                type="file"
                id="fileInput"
                accept="image/*"
                onChange={handleUpload}
                style={{ display: "none" }}
              />
            </>
          )}

          {(image || photos.length > 0) && (
            <>
              <label className="fun-text">🎨 Choose Filter: </label>
              <select value={filter} onChange={(e) => setFilter(e.target.value)} className="btn">
                <option value="none">None</option>
                <option value="grayscale(100%)">Grayscale</option>
                <option value="sepia(100%)">Sepia</option>
                <option value="contrast(200%)">High Contrast</option>
                <option value="brightness(150%)">Bright</option>
                <option value="blur(2px)">Blur</option>
              </select>

              {image && (
                <>
                  <button onClick={() => {
                    const link = document.createElement("a");
                    link.download = "uploaded.png";
                    link.href = image;
                    link.click();
                  }} className="btn">💾 Download</button>
                  <button onClick={() => setImage(null)} className="btn" style={{ background: "#ff4444" }}>🔄 Retake</button>
                </>
              )}

              {photos.length > 0 && (
                <>
                  <div className="strip-container">
                    {photos.map((p, idx) => (
                      <img key={idx} src={p} alt="" />
                    ))}
                  </div>
                  <button onClick={downloadStrip} className="btn">💾 Download Strip</button>
                  <button onClick={resetPhotos} className="btn" style={{ background: "#ff4444" }}>🔄 Reset Strip</button>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <footer></footer>
    </div>
  );
}

export default App;
