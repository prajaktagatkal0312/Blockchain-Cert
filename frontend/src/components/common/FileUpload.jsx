import React, { useCallback, useState } from 'react';
import { UploadCloud, File as FileIcon, X } from 'lucide-react';

const FileUpload = ({ onFileSelect, accept = "application/pdf" }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      if (onFileSelect) onFileSelect(file);
    }
  }, [onFileSelect]);

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (onFileSelect) onFileSelect(file);
    }
  };

  const removeFile = (e) => {
      e.stopPropagation();
      setSelectedFile(null);
      if (onFileSelect) onFileSelect(null);
  };

  return (
    <div 
      className={`relative w-full border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300
                  ${dragActive ? 'border-blue-500 bg-blue-50 shadow-inner' : 'border-gray-300 bg-gray-50/50 hover:bg-gray-50 hover:border-blue-400'}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept={accept}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        onChange={handleChange}
      />
      
      {!selectedFile ? (
        <div className="flex flex-col items-center justify-center pointer-events-none">
          <div className={`p-4 rounded-full mb-4 transition-colors duration-300 ${dragActive ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
             <UploadCloud className="w-8 h-8" />
          </div>
          <p className="text-lg font-bold text-gray-800">Drag & Drop your PDF document here</p>
          <p className="text-sm text-gray-500 mt-2">or click to browse securely from local disk</p>
          <span className="mt-5 px-6 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold shadow-sm text-gray-700 pointer-events-none">
             Browse Files (Max 10MB)
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-center p-4 bg-white rounded-xl border border-blue-200 shadow-md relative z-10 pointer-events-auto w-full max-w-sm mx-auto transform animate-in zoom-in-95 duration-200">
           <div className="bg-blue-50 p-2.5 rounded-lg mr-4">
             <FileIcon className="w-7 h-7 text-blue-600 shrink-0" />
           </div>
           <div className="text-left overflow-hidden w-full">
               <p className="text-sm font-bold text-gray-900 truncate">{selectedFile.name}</p>
               <p className="text-xs font-medium text-gray-500 mt-0.5">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
           </div>
           <button onClick={removeFile} className="ml-auto p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg transition-colors group">
               <X className="w-5 h-5 group-hover:scale-110 transition-transform"/>
           </button>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
