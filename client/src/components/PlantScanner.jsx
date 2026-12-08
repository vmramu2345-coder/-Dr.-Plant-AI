import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, X, Upload, AlertCircle, RefreshCw } from 'lucide-react';

export default function PlantScanner({ onCapture, onClose }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const requestIdRef = useRef(0);

  const [videoDevices, setVideoDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [isStarting, setIsStarting] = useState(true);
  const [isCameraReady, setIsCameraReady] = useState(false);

  const stopCurrentStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async (deviceId = '') => {
    const requestId = ++requestIdRef.current;
    setCameraError('');
    setIsStarting(true);
    setIsCameraReady(false);
    stopCurrentStream();

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is unavailable in this browser or connection. Use the secure site or upload a photo.');
      setIsStarting(false);
      return;
    }

    try {
      const videoConstraints = {
        ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: { ideal: 'environment' } }),
        width: { ideal: 1280 },
        height: { ideal: 720 }
      };
      const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: videoConstraints });

      if (requestId !== requestIdRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      const video = videoRef.current;
      if (!video) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();

      let videoInputs = [];
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        videoInputs = devices.filter((device) => device.kind === 'videoinput');
      } catch (error) {
        console.error('Camera device enumeration failed:', error);
      }

      if (requestId !== requestIdRef.current) return;

      setVideoDevices(videoInputs);
      const activeDeviceId = stream.getVideoTracks()[0]?.getSettings?.().deviceId
        || deviceId
        || videoInputs[0]?.deviceId
        || '';
      setSelectedDeviceId(activeDeviceId);
    } catch (error) {
      if (requestId === requestIdRef.current) {
        console.error('Camera access failed:', error);
        stopCurrentStream();
        const errorName = error?.name;
        const message = errorName === 'NotAllowedError' || errorName === 'SecurityError'
          ? 'Camera permission is blocked. Allow camera access in your browser settings, then retry or upload a photo.'
          : errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError'
            ? 'No camera was found. Connect a camera or upload a photo to continue.'
            : errorName === 'NotReadableError' || errorName === 'TrackStartError'
              ? 'The camera is in use by another app. Close it and retry, or upload a photo.'
              : 'Unable to open the camera. Check browser permissions, then retry or upload a photo.';
        setCameraError(message);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setIsStarting(false);
      }
    }
  }, [stopCurrentStream]);

  useEffect(() => {
    void startCamera();

    return () => {
      requestIdRef.current += 1;
      stopCurrentStream();
    };
  }, [startCamera, stopCurrentStream]);

  // Cycle through available camera hardware
  const cycleCamera = () => {
    if (videoDevices.length <= 1) return;
    const currentIndex = videoDevices.findIndex((d) => d.deviceId === selectedDeviceId);
    const nextIndex = (currentIndex + 1) % videoDevices.length;
    void startCamera(videoDevices[nextIndex].deviceId);
  };

  // Pass the image Blob to the dashboard so it is read and compressed once.
  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video || !isCameraReady || !video.videoWidth) return;

    const MAX_DIMENSION = 1024;
    let width = video.videoWidth;
    let height = video.videoHeight;

    if (width > height && width > MAX_DIMENSION) {
      height = Math.round((height * MAX_DIMENSION) / width);
      width = MAX_DIMENSION;
    } else if (height > MAX_DIMENSION) {
      width = Math.round((width * MAX_DIMENSION) / height);
      height = MAX_DIMENSION;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      stopCurrentStream();
      setCameraError('Unable to prepare the photo. Retry the camera or upload an image.');
      return;
    }

    ctx.drawImage(video, 0, 0, width, height);

    canvas.toBlob((blob) => {
      if (!blob) {
        stopCurrentStream();
        setCameraError('Unable to capture the photo. Retry the camera or upload an image.');
        return;
      }

      stopCurrentStream();
      onCapture?.(blob);
    }, 'image/jpeg', 0.85);
  };

  const handleFileUpload = (e) => {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (file && onCapture) {
      stopCurrentStream();
      onCapture(file);
    }
  };

  const handleClose = () => {
    stopCurrentStream();
    if (onClose) onClose();
  };

  return (
    <div className="relative w-full flex flex-col items-center bg-slate-900 p-4 rounded-xl text-white shadow-md">
      {/* Close Button */}
      <button
        type="button"
        onClick={handleClose}
        className="absolute top-3 right-3 z-10 p-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-full transition-colors"
      >
        <X className="w-4 h-4" />
      </button>

      {cameraError ? (
        <div className="w-full py-6 flex flex-col items-center justify-center text-center">
          <AlertCircle className="w-10 h-10 text-amber-400 mb-2" />
          <h4 className="text-sm font-bold text-slate-100 mb-1">Camera unavailable</h4>
          <p className="text-xs text-slate-400 max-w-xs mb-4">{cameraError}</p>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />

          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => void startCamera()}
              disabled={isStarting}
              className="flex items-center gap-2 py-2.5 px-4 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className="w-4 h-4" />
              Retry Camera
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-bold transition-colors shadow"
            >
              <Upload className="w-4 h-4" />
              Upload Plant Photo
            </button>
          </div>
        </div>
      ) : (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            onLoadedMetadata={() => setIsCameraReady(true)}
            className="w-full h-64 object-cover rounded-lg bg-black mb-3 border border-slate-800"
          />
          {isStarting && (
            <p className="mb-3 text-xs text-slate-300">Waiting for camera permission...</p>
          )}

          {/* Camera Selection Dropdown for Multi-Camera Devices */}
          {videoDevices.length > 1 && (
            <select
              value={selectedDeviceId}
              onChange={(e) => {
                const deviceId = e.target.value;
                setSelectedDeviceId(deviceId);
                void startCamera(deviceId);
              }}
              className="mb-3 w-full max-w-xs bg-slate-800 text-xs text-slate-200 border border-slate-700 rounded-lg p-2 focus:outline-none"
            >
              {videoDevices.map((device, idx) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label || `Camera ${idx + 1}`}
                </option>
              ))}
            </select>
          )}

          <div className="flex gap-3">
            {/* Switch Camera Button */}
            {videoDevices.length > 1 && (
              <button
                type="button"
                onClick={cycleCamera}
                disabled={isStarting}
                className="flex items-center gap-2 py-2 px-4 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Switch Cam
              </button>
            )}

            {/* Capture Button */}
            <button
              type="button"
              onClick={capturePhoto}
              disabled={isStarting || !isCameraReady}
              className="flex items-center gap-2 py-2 px-5 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Camera className="w-4 h-4" />
              Capture Photo
            </button>
          </div>
        </>
      )}
    </div>
  );
}