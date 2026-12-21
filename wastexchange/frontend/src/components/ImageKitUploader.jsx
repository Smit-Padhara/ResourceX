import React, { useState, useRef } from 'react';
import api from '../services/api';
import { UploadCloud, CheckCircle2, Image as ImageIcon, RefreshCw, X, CloudLightning } from 'lucide-react';

const ImageKitUploader = ({ value, onChange, label = "Upload Image from Device" }) => {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const processFile = async (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WEBP, etc.)');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError('Image file size must be less than 15MB');
      return;
    }

    setError('');
    setUploading(true);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64Data = reader.result;
        try {
          const res = await api.post('/upload/imagekit', {
            file: base64Data,
            fileName: file.name,
            folder: '/industrial_assets'
          });

          if (res.data.success && res.data.url) {
            onChange(res.data.url);
          } else {
            throw new Error(res.data.message || 'ImageKit upload failed');
          }
        } catch (err) {
          console.error('ImageKit Upload error', err);
          setError('Failed to upload image to ImageKit. Please try again.');
        } finally {
          setUploading(false);
        }
      };
    } catch (e) {
      setError('Error reading device file');
      setUploading(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const triggerSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-300">{label}</label>
        <span className="inline-flex items-center text-[10px] font-extrabold text-cyan-400 bg-cyan-950/60 border border-cyan-800 px-2 py-0.5 rounded-full">
          <CloudLightning className="w-3 h-3 mr-1" /> ImageKit CDN Storage
        </span>
      </div>

      <input 
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div className="relative group bg-slate-950 border border-slate-800 rounded-2xl p-3 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 flex-shrink-0 relative">
            <img src={value} alt="Uploaded Device Asset" className="w-full h-full object-cover" />
            <div className="absolute top-1 right-1 bg-emerald-600 text-white rounded-full p-0.5 shadow-md">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-1.5 text-left">
            <div className="flex items-center space-x-1 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Image Uploaded to ImageKit</span>
            </div>
            <p className="text-[11px] font-mono text-slate-400 truncate bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-850">
              {value}
            </p>
            <p className="text-[10px] text-slate-500">
              CDN URL link saved to database to optimize database speed.
            </p>
          </div>

          <div className="flex sm:flex-col gap-2">
            <button
              type="button"
              onClick={triggerSelect}
              disabled={uploading}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Replace</span>
            </button>

            <button
              type="button"
              onClick={() => onChange('')}
              className="px-3 py-1.5 bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : (
        <div 
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={triggerSelect}
          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
            dragActive 
              ? 'border-emerald-500 bg-emerald-950/20' 
              : 'border-slate-800 hover:border-slate-700 bg-slate-950/60 hover:bg-slate-950'
          }`}
        >
          {uploading ? (
            <div className="py-3 space-y-2">
              <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
              <p className="text-xs font-bold text-white">Uploading to ImageKit CDN...</p>
              <p className="text-[10px] text-slate-400">Storing image & generating CDN link for database</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-400 flex items-center justify-center mx-auto">
                <UploadCloud className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-white">Click to upload photo from device</p>
                <p className="text-[11px] text-slate-400 mt-0.5">or drag and drop your image file here (PNG, JPG, WEBP)</p>
              </div>
              <div className="pt-2">
                <span className="inline-block px-3 py-1 bg-slate-900 text-slate-300 text-[10px] font-semibold rounded-lg border border-slate-800">
                  ImageKit automatically hosts image & stores CDN link
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="text-[11px] font-semibold text-rose-400 mt-1">{error}</p>
      )}
    </div>
  );
};

export default ImageKitUploader;
