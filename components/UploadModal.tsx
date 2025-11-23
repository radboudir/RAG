/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useCallback } from 'react';
import UploadCloudIcon from './icons/UploadCloudIcon';
import CarIcon from './icons/CarIcon';
import WashingMachineIcon from './icons/WashingMachineIcon';
import TrashIcon from './icons/TrashIcon';
import Spinner from './Spinner';

interface UploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUpload: (files: File[]) => void;
}

// Sample documents available for quick testing
const sampleDocuments = [
    {
        name: 'Hyundai i10 Manual',
        url: 'https://www.hyundai.com/content/dam/hyundai/in/en/data/connect-to-service/owners-manual/2025/i20&i20nlineFromOct2023-Present.pdf',
        icon: <CarIcon />,
        fileName: 'hyundai-i10-manual.pdf'
    },
    {
        name: 'LG Washer Manual',
        url: 'https://www.lg.com/us/support/products/documents/WM2077CW.pdf',
        icon: <WashingMachineIcon />,
        fileName: 'lg-washer-manual.pdf'
    }
];

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUpload }) => {
    const [files, setFiles] = useState<File[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const [loadingSample, setLoadingSample] = useState<string | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            setFiles(prev => [...prev, ...Array.from(event.target.files!)]);
        }
    };
    
    const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(false);
        if (event.dataTransfer.files) {
            setFiles(prev => [...prev, ...Array.from(event.dataTransfer.files)]);
        }
    }, []);

    // Optimized: only update state if not already dragging
    const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        if (!isDragging) setIsDragging(true);
    }, [isDragging]);
    
    const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleSelectSample = async (name: string, url: string, fileName: string) => {
        if (loadingSample) return;
        setLoadingSample(name);
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Failed to fetch ${name}: ${response.statusText}`);
            }
            const blob = await response.blob();
            const file = new File([blob], fileName, { type: blob.type });
            setFiles(prev => [...prev, file]);
        } catch (error) {
            console.error("Error fetching sample file:", error);
            alert(`Could not fetch the sample document. This might be due to CORS policy. Please try uploading a local file.`);
        } finally {
            setLoadingSample(null);
        }
    };

    // Validate files before uploading
    const handleConfirmUpload = () => {
        if (files.length === 0) return;
        onUpload(files);
        handleClose();
    };

    const handleClose = () => {
        setFiles([]);
        onClose();
    };

    // Remove individual file from selection
    const handleRemoveFile = (indexToRemove: number) => {
        setFiles(prevFiles => prevFiles.filter((_, index) => index !== indexToRemove));
    };

    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" 
            role="dialog" 
            aria-modal="true" 
            aria-labelledby="upload-title"
            onClick={handleClose}
        >
            <div 
                className="bg-gem-slate p-8 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 id="upload-title" className="text-2xl font-bold mb-6">Upload Documents</h2>
                
                {/* Drag & Drop Zone */}
                <div 
                    className={`relative border-2 border-dashed rounded-lg p-10 text-center transition-colors mb-6 ${
                        isDragging ? 'border-gem-blue bg-gem-mist/10' : 'border-gem-mist/50'
                    }`}
                    onDrop={handleDrop} 
                    onDragOver={handleDragOver} 
                    onDragLeave={handleDragLeave}
                >
                    <div className="flex flex-col items-center justify-center">
                        <UploadCloudIcon />
                        <p className="mt-4 text-lg text-gem-offwhite/80">Drag & drop your files here</p>
                        <input 
                            id="modal-file-upload" 
                            type="file" 
                            multiple 
                            className="hidden" 
                            onChange={handleFileChange} 
                            accept=".pdf,.txt,.md,.csv"
                        />
                        <label 
                            htmlFor="modal-file-upload" 
                            className="mt-4 cursor-pointer px-6 py-2 bg-gem-blue text-white rounded-full font-semibold hover:bg-blue-500 transition-colors"
                            title="Select files from your device"
                        >
                            Or Browse Files
                        </label>
                    </div>
                </div>

                {/* Selected Files List */}
                {files.length > 0 && (
                    <div className="mb-6">
                        <h4 className="font-semibold mb-2">Selected Files ({files.length}):</h4>
                        <ul className="max-h-40 overflow-y-auto space-y-2 pr-2">
                            {files.map((file, index) => (
                                <li 
                                    key={`${file.name}-${index}`} 
                                    className="text-sm bg-gem-mist/50 p-3 rounded-md flex justify-between items-center group"
                                >
                                    <span className="truncate flex-1" title={file.name}>{file.name}</span>
                                    <div className="flex items-center flex-shrink-0 ml-2">
                                        <span className="text-xs text-gem-offwhite/50 mr-2">
                                            {(file.size / 1024).toFixed(2)} KB
                                        </span>
                                        <button 
                                            onClick={() => handleRemoveFile(index)}
                                            className="p-1 text-red-400 hover:text-red-300 rounded-full transition-colors"
                                            aria-label={`Remove ${file.name}`}
                                            title="Remove this file"
                                        >
                                            <TrashIcon />
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Sample Documents Section */}
                <div className="mb-6">
                    <div className="flex items-center mb-4">
                        <div className="flex-grow border-t border-gem-mist"></div>
                        <span className="flex-shrink mx-4 text-gem-offwhite/60">OR TRY A SAMPLE</span>
                        <div className="flex-grow border-t border-gem-mist"></div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {sampleDocuments.map(doc => (
                            <button
                                key={doc.name}
                                onClick={() => handleSelectSample(doc.name, doc.url, doc.fileName)}
                                disabled={!!loadingSample}
                                className="bg-gem-mist/30 p-4 rounded-lg border border-gem-mist/30 hover:border-gem-blue/50 hover:bg-gem-mist/20 transition-all text-left flex items-center space-x-3 disabled:opacity-50 disabled:cursor-wait"
                                title={`Add ${doc.name} to selection`}
                            >
                                <div className="w-12 h-12 flex items-center justify-center flex-shrink-0 bg-gem-mist/20 rounded-lg">
                                    {loadingSample === doc.name ? <Spinner /> : doc.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-gem-offwhite truncate">{doc.name}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3">
                    <button 
                        onClick={handleClose}
                        className="px-6 py-2 rounded-md bg-gem-mist hover:bg-gem-mist/70 transition-colors"
                        title="Cancel and close"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleConfirmUpload}
                        disabled={files.length === 0}
                        className="px-6 py-2 rounded-md bg-gem-blue hover:bg-blue-500 text-white font-semibold transition-colors disabled:bg-gem-mist/50 disabled:cursor-not-allowed"
                        title={files.length === 0 ? "Please select at least one file" : "Upload selected files"}
                    >
                        Upload {files.length > 0 && `(${files.length})`}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UploadModal;