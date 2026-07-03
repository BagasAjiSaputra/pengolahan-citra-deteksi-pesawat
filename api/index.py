import cv2
import numpy as np
import base64
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn

app = FastAPI(title="Backend Pengolahan Citra - Deteksi Pesawat", version="1.0")

# Mengaktifkan CORS agar frontend Next.js (port 3000) bisa terhubung
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def image_to_base64_uri(img: np.ndarray, format: str = "png") -> str:
    # Mengubah numpy array gambar (BGR atau Grayscale) menjadi Base64 Data URI. 
    success, encoded_img = cv2.imencode(f".{format}", img)
    if not success:
        raise ValueError("Gagal melakukan encoding gambar ke OpenCV format.")
    base64_str = base64.b64encode(encoded_img).decode("utf-8")
    return f"data:image/{format};base64,{base64_str}"


@app.get("/api/status")
async def status():
    return {"status": "ok", "message": "Backend Pengolahan Citra siap berjalan."}


def process_image_pipeline(img_bgr: np.ndarray):
    h_orig, w_orig = img_bgr.shape[:2]
    
    # 1. REPRESENTASI & DIGITALISASI CITRA
    # Konversi BGR ke RGB
    img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    
    # Konversi ke Grayscale
    gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
    
    # Reduksi Noise (Median Filter 5x5) untuk membersihkan noise langit/latar belakang
    denoised = cv2.medianBlur(gray, 5)
    
    # Kuantisasi warna (4 level)
    levels = 4
    size_interval = 256 / levels
    quantized = (np.round(gray / size_interval) * size_interval).clip(0, 255).astype(np.uint8)
    
    # Downsampling & Upsampling
    low_res = cv2.resize(gray, (50, 50), interpolation=cv2.INTER_AREA)
    upsampled_nearest = cv2.resize(low_res, (w_orig, h_orig), interpolation=cv2.INTER_NEAREST)
    
    # 2. OPERASI GEOMETRI & ARITMATIKA
    # Rotasi 45 Derajat
    center = (w_orig // 2, h_orig // 2)
    rot_matrix = cv2.getRotationMatrix2D(center, 45, 1.0)
    rotated = cv2.warpAffine(gray, rot_matrix, (w_orig, h_orig))
    
    # Flipping Horizontal
    flipped = cv2.flip(gray, 1)
    
    # Scaling (Resize diperkecil 50%)
    scaled_down = cv2.resize(gray, (w_orig // 2, h_orig // 2), interpolation=cv2.INTER_AREA)
    
    # Negasi (Inversi)
    negated = 255 - gray
    
    # 3. DETEKSI TEPI
    # Sobel (Menggunakan citra denoised agar tepi lebih bersih dari noise)
    blur_light = cv2.GaussianBlur(denoised, (3, 3), 0)
    sobel_x = cv2.Sobel(blur_light, cv2.CV_64F, 1, 0, ksize=3)
    sobel_y = cv2.Sobel(blur_light, cv2.CV_64F, 0, 1, ksize=3)
    sobel_mag = np.sqrt(sobel_x**2 + sobel_y**2)
    sobel_output = np.uint8(np.clip(sobel_mag, 0, 255))
    
    # Prewitt
    kernel_prewitt_x = np.array([[1, 0, -1], [1, 0, -1], [1, 0, -1]], dtype=np.float32)
    kernel_prewitt_y = np.array([[1, 1, 1], [0, 0, 0], [-1, -1, -1]], dtype=np.float32)
    prew_x = cv2.filter2D(blur_light, cv2.CV_64F, kernel_prewitt_x)
    prew_y = cv2.filter2D(blur_light, cv2.CV_64F, kernel_prewitt_y)
    prewitt_mag = np.sqrt(prew_x**2 + prew_y**2)
    prewitt_output = np.uint8(np.clip(prewitt_mag, 0, 255))
    
    # Laplacian
    laplacian = cv2.Laplacian(blur_light, cv2.CV_64F)
    laplacian_output = np.uint8(np.clip(np.abs(laplacian), 0, 255))
    
    # 4. SEGMENTASI CITRA & FILTER NOISE BINER
    # Binarization (Otsu) pada citra terfilter
    _, binary = cv2.threshold(denoised, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    
    # Morphological Opening (Erosi diikuti Dilasi) untuk menghilangkan noise kecil (awan/langit) di background
    kernel_morph = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    binary_clean = cv2.morphologyEx(binary, cv2.MORPH_OPEN, kernel_morph)
    
    # Temukan kontur pada masker biner yang bersih
    contours, _ = cv2.findContours(binary_clean, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    features = {
        "Area": 0,
        "Perimeter": 0,
        "Aspect Ratio": 0,
        "Solidity": 0,
        "Extent": 0
    }
    
    contour_img = img_rgb.copy()
    cropped = gray.copy()
    
    if len(contours) > 0:
        main_contour = max(contours, key=cv2.contourArea)
        area = cv2.contourArea(main_contour)
        perimeter = cv2.arcLength(main_contour, True)
        
        x, y, w_box, h_box = cv2.boundingRect(main_contour)
        aspect_ratio = float(w_box) / h_box if h_box > 0 else 0
        
        hull = cv2.convexHull(main_contour)
        hull_area = cv2.contourArea(hull)
        
        solidity = float(area) / hull_area if hull_area > 0 else 0
        extent = float(area) / (w_box * h_box) if (w_box * h_box) > 0 else 0
        
        # ROI Cropping
        pad = 20
        y1 = max(0, y - pad)
        y2 = min(h_orig, y + h_box + pad)
        x1 = max(0, x - pad)
        x2 = min(w_orig, x + w_box + pad)
        cropped = gray[y1:y2, x1:x2]
        
        features = {
            "Area": int(area),
            "Perimeter": round(perimeter, 2),
            "Aspect Ratio": round(aspect_ratio, 3),
            "Solidity": round(solidity, 3),
            "Extent": round(extent, 3)
        }
        
        # Gambar Bounding Box (Indigo) dan Kontur Terluar (Emerald Green)
        cv2.rectangle(contour_img, (x, y), (x + w_box, y + h_box), (99, 102, 241), 2)
        cv2.drawContours(contour_img, [main_contour], -1, (34, 197, 94), 2)
    else:
        cropped = gray[int(h_orig*0.15):int(h_orig*0.85), int(w_orig*0.15):int(w_orig*0.85)]
    
    images_base64 = {
        "original": image_to_base64_uri(img_rgb),
        "grayscale": image_to_base64_uri(gray),
        "denoised": image_to_base64_uri(denoised),
        "quantized": image_to_base64_uri(quantized),
        "sampling": image_to_base64_uri(upsampled_nearest),
        "rotated": image_to_base64_uri(rotated),
        "flipped": image_to_base64_uri(flipped),
        "scaled_down": image_to_base64_uri(scaled_down),
        "cropped": image_to_base64_uri(cropped),
        "negated": image_to_base64_uri(negated),
        "sobel": image_to_base64_uri(sobel_output),
        "prewitt": image_to_base64_uri(prewitt_output),
        "laplacian": image_to_base64_uri(laplacian_output),
        "binary_mask": image_to_base64_uri(binary),
        "binary_clean": image_to_base64_uri(binary_clean),
        "contour_overlay": image_to_base64_uri(contour_img)
    }
    
    return JSONResponse(content={
        "features": features,
        "images": images_base64
    })

@app.post("/api/process")
async def process_image(file: UploadFile = File(...)):
    # Validasi tipe file
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File yang diunggah harus berupa gambar.")
    
    # Baca bytes gambar
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    img_bgr = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if img_bgr is None:
        raise HTTPException(status_code=400, detail="Format gambar tidak valid atau tidak terbaca.")
        
    return process_image_pipeline(img_bgr)

if __name__ == "__main__":
    uvicorn.run("index:app", host="127.0.0.1", port=8000, reload=True)
