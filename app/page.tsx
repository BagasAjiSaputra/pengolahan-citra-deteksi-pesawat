"use client";

import React, { useState, useRef } from "react";

interface Features {
  Area: number;
  Perimeter: number;
  "Aspect Ratio": number;
  Solidity: number;
  Extent: number;
}

interface ProcessedImages {
  original: string;
  grayscale: string;
  denoised: string;
  quantized: string;
  sampling: string;
  rotated: string;
  flipped: string;
  scaled_down: string;
  cropped: string;
  negated: string;
  sobel: string;
  prewitt: string;
  laplacian: string;
  binary_mask: string;
  binary_clean: string;
  contour_overlay: string;
}

interface APIResponse {
  features: Features;
  images: ProcessedImages;
}

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<APIResponse | null>(null);
  const [activeTab, setActiveTab] = useState<"geometri" | "tepi" | "segmentasi">("geometri");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/process", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errDetail = await response.json();
        throw new Error(errDetail.detail || "Gagal memproses gambar.");
      }

      const result = await response.json();
      setData(result);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat menghubungi server backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleUpload(e.target.files[0]);
    }
  };


  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-16 selection:bg-indigo-500 selection:text-white">
      <header className="border-b border-zinc-800 bg-zinc-900/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-zinc-50 to-zinc-300 bg-clip-text text-transparent">AeroVision</h1>
              <p className="text-xs text-zinc-500 font-medium">UAS Pengolahan Citra Digital</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs text-zinc-400 font-medium">FastAPI Python Terhubung</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 mt-8">
        <div className="text-center md:text-left mb-8">
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl text-zinc-50">
            Analisis Objek Pesawat dari Noise Langit
          </h2>
          <p className="mt-2 text-zinc-400 max-w-2xl text-sm md:text-base">
            Platform interaktif untuk menguji representasi citra, reduksi noise (spasial filter), operasi geometri, deteksi tepi, dan segmentasi morfologi guna mengisolasi objek pesawat dari derau (noise) latar belakang langit.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="group border-2 border-dashed border-zinc-800 hover:border-indigo-500/80 bg-zinc-900/30 hover:bg-indigo-950/10 rounded-2xl p-8 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-300 shadow-md shadow-black/40"
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*" 
              />
              <div className="w-16 h-16 rounded-full bg-zinc-900 group-hover:bg-indigo-950 flex items-center justify-center border border-zinc-800 group-hover:border-indigo-500/30 transition-all duration-300">
                <svg className="w-8 h-8 text-zinc-400 group-hover:text-indigo-400 transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </div>
              <div className="text-center">
                <p className="text-zinc-200 font-semibold group-hover:text-indigo-400 transition-colors">Pilih gambar atau drop di sini</p>
                <p className="text-xs text-zinc-500 mt-1">PNG, JPG, BMP hingga 10MB</p>
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-xl border border-red-500/20 bg-red-950/20 text-red-400 text-sm flex gap-2">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            {loading ? (
              <div className="border border-zinc-800 bg-zinc-900/30 rounded-2xl p-12 flex flex-col items-center justify-center gap-4 text-center min-h-[350px]">
                <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <div className="mt-2">
                  <h3 className="text-lg font-bold text-zinc-200">Sedang Memproses Gambar...</h3>
                  <p className="text-sm text-zinc-500 mt-1">Menghitung matriks piksel, deteksi tepi, dan mengekstraksi geometri.</p>
                </div>
              </div>
            ) : data ? (
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border border-zinc-800 bg-zinc-900/40 rounded-2xl p-5 flex flex-col gap-3 shadow-md shadow-black/10">
                    <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Visualisasi Kontur & Bounding Box</h3>
                    <div className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 aspect-square relative flex items-center justify-center">
                      <img 
                        src={data.images.contour_overlay} 
                        alt="Hasil Analisis Geometri" 
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  </div>

                  <div className="border border-zinc-800 bg-zinc-900/40 rounded-2xl p-5 flex flex-col gap-4 shadow-md shadow-black/10">
                    <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Metrik Deskriptor Bentuk</h3>
                    
                    <div className="flex flex-col gap-3">
                      <div>
                        <div className="flex justify-between text-xs font-medium mb-1">
                          <span className="text-zinc-400">Aspect Ratio (Rentang / Panjang)</span>
                          <span className="text-zinc-200 font-bold">{data.features["Aspect Ratio"]}</span>
                        </div>
                        <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-amber-500 rounded-full" 
                            style={{ width: `${Math.min(100, data.features["Aspect Ratio"] * 70)}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium mb-1">
                          <span className="text-zinc-400">Solidity (Kepadatan Hull)</span>
                          <span className="text-zinc-200 font-bold">{(data.features.Solidity * 100).toFixed(0)}%</span>
                        </div>
                        <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full bg-indigo-500"
                            style={{ width: `${data.features.Solidity * 100}%` }}
                          ></div>
                        </div>
                        <p className="text-[10px] text-zinc-500 mt-1">
                          Rasio luas kontur objek dibanding dengan luas Convex Hull-nya. Menunjukkan kepadatan dan kekompakan bentuk objek.
                        </p>
                      </div>
 
                      <div>
                        <div className="flex justify-between text-xs font-medium mb-1">
                          <span className="text-zinc-400">Extent (Okupansi Bounding Box)</span>
                          <span className="text-zinc-200 font-bold">{(data.features.Extent * 100).toFixed(0)}%</span>
                        </div>
                        <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full bg-indigo-500"
                            style={{ width: `${data.features.Extent * 100}%` }}
                          ></div>
                        </div>
                        <p className="text-[10px] text-zinc-500 mt-1">
                          Rasio luas kontur objek dibanding dengan luas boks pembatas (Bounding Box). Menunjukkan okupansi objek terhadap boks pembatas.
                        </p>
                      </div>

                      <div className="mt-2 pt-2 border-t border-zinc-800 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-zinc-500 block">Luas Objek (Area)</span>
                          <span className="text-zinc-300 font-semibold">{data.features.Area} piksel</span>
                        </div>
                        <div>
                          <span className="text-zinc-500 block">Keliling (Perimeter)</span>
                          <span className="text-zinc-300 font-semibold">{data.features.Perimeter} piksel</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="border border-zinc-800 bg-zinc-900/10 rounded-2xl p-12 flex flex-col items-center justify-center gap-4 text-center min-h-[350px]">
                <div className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-600">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-zinc-400">Belum Ada Gambar Diproses</h3>
                  <p className="text-sm text-zinc-600 mt-1 max-w-sm">Unggah gambar objek Anda untuk melihat visualisasi pengolahan citra.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {data && (
          <div className="mt-12 border border-zinc-800 bg-zinc-900/30 rounded-2xl p-6 shadow-lg shadow-black/20">
            <h3 className="text-lg font-bold text-zinc-100 mb-6 flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
              Langkah Pengolahan Citra Digital
            </h3>

            <div className="flex border-b border-zinc-800 gap-1 mb-6 overflow-x-auto pb-px">
              <button
                onClick={() => setActiveTab("geometri")}
                className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex-shrink-0 ${
                  activeTab === "geometri"
                    ? "border-indigo-500 text-indigo-400"
                    : "border-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                1. Representasi & Geometri
              </button>
              <button
                onClick={() => setActiveTab("tepi")}
                className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex-shrink-0 ${
                  activeTab === "tepi"
                    ? "border-indigo-500 text-indigo-400"
                    : "border-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                2. Deteksi Tepi
              </button>
              <button
                onClick={() => setActiveTab("segmentasi")}
                className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex-shrink-0 ${
                  activeTab === "segmentasi"
                    ? "border-indigo-500 text-indigo-400"
                    : "border-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                3. Segmentasi & Kontur
              </button>
            </div>

            <div>
              {activeTab === "geometri" && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-3 flex flex-col gap-2">
                    <span className="text-xs font-bold text-zinc-400">A. Citra Asli (RGB)</span>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.original} alt="Asli" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-3 flex flex-col gap-2">
                    <span className="text-xs font-bold text-zinc-400">B. Konversi Grayscale</span>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.grayscale} alt="Grayscale" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-3 flex flex-col gap-2">
                    <span className="text-xs font-bold text-zinc-400">C. Kuantisasi Warna (2-bit)</span>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.quantized} alt="Quantized" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-3 flex flex-col gap-2">
                    <span className="text-xs font-bold text-zinc-400">D. Spasial Sampling (Pixelated)</span>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.sampling} alt="Sampling" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-3 flex flex-col gap-2">
                    <span className="text-xs font-bold text-zinc-400">E. Rotasi Affine (45°)</span>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.rotated} alt="Rotated" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-3 flex flex-col gap-2">
                    <span className="text-xs font-bold text-zinc-400">F. Flip Horizontal</span>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.flipped} alt="Flipped" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-3 flex flex-col gap-2">
                    <span className="text-xs font-bold text-zinc-400">G. Scaling Down (50% Size)</span>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.scaled_down} alt="Scaled Down" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-3 flex flex-col gap-2">
                    <span className="text-xs font-bold text-zinc-400">H. Negasi (Inversi Warna)</span>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.negated} alt="Negated" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-3 flex flex-col gap-2">
                    <span className="text-xs font-bold text-zinc-400">I. ROI Cropping (Fokus Objek)</span>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.cropped} alt="Cropped" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-3 flex flex-col gap-2">
                    <span className="text-xs font-bold text-zinc-400">J. Reduksi Noise (Median Filter)</span>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.denoised} alt="Denoised" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "tepi" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-4 flex flex-col gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-zinc-200">A. Sobel Edge Detection</h4>
                      <p className="text-xs text-zinc-500 mt-0.5">Mendeteksi perubahan intensitas horizontal & vertikal menggunakan bobot Gaussian tengah.</p>
                    </div>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.sobel} alt="Sobel" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-4 flex flex-col gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-zinc-200">B. Prewitt Edge Detection</h4>
                      <p className="text-xs text-zinc-500 mt-0.5">Menggunakan kernel kustom (3x3 filter2D) dengan bobot rata untuk memperkirakan turunan citra.</p>
                    </div>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.prewitt} alt="Prewitt" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-4 flex flex-col gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-zinc-200">C. Laplacian Edge Detection</h4>
                      <p className="text-xs text-zinc-500 mt-0.5">Isotropic operator turunan kedua untuk mendeteksi tepi garis tajam multi-arah.</p>
                    </div>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.laplacian} alt="Laplacian" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "segmentasi" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-4 flex flex-col gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-zinc-200">A. Otsu Binarization (Thresholding)</h4>
                      <p className="text-xs text-zinc-500 mt-0.5">Memisahkan objek secara adaptif dengan varians intensitas global.</p>
                    </div>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.binary_mask} alt="Otsu Binarization" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-4 flex flex-col gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-zinc-200">B. Denoising Mask (Morphological Opening)</h4>
                      <p className="text-xs text-zinc-500 mt-0.5">Menghilangkan sisa noise langit (bintik/awan kecil) di latar belakang.</p>
                    </div>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.binary_clean} alt="Morphological Opening" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl p-4 flex flex-col gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-zinc-200">C. Ekstraksi Kontur Terluar</h4>
                      <p className="text-xs text-zinc-500 mt-0.5">Menelusuri batas piksel terluar pada biner bersih untuk fitur objek.</p>
                    </div>
                    <div className="aspect-square bg-black rounded-lg overflow-hidden flex items-center justify-center border border-zinc-800">
                      <img src={data.images.contour_overlay} alt="Kontur Objek" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
