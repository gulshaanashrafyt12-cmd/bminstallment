'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, X, Check, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';

export default function ImeiScannerModal({ isOpen, onClose, onScanSuccess, targetField = 'IMEI 1' }) {
  const [scannerError, setScannerError] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const scannerElementId = 'imei-camera-viewport';

    const startScanner = async () => {
      try {
        setScannerError(null);
        setIsScanning(true);

        const html5QrCode = new Html5Qrcode(scannerElementId);
        html5QrCodeRef.current = html5QrCode;

        const config = {
          fps: 15,
          qrbox: { width: 280, height: 160 },
          aspectRatio: 1.777778,
          formatsToSupport: [
            // Standard Phone Box Barcodes
            0, // QR
            1, // AZTEC
            2, // CODABAR
            3, // CODE_39
            4, // CODE_93
            5, // CODE_128 (Most IMEI barcodes)
            6, // DATA_MATRIX
            7, // MAXICODE
            8, // ITF
            9, // EAN_13
            10, // EAN_8
            11, // PDF_417
            12, // RSS_14
            13, // RSS_EXPANDED
            14, // UPC_A
            15, // UPC_E
            16, // UPC_EAN_EXTENSION
          ],
        };

        await html5QrCode.start(
          { facingMode: 'environment' }, // Rear camera on phones
          config,
          (decodedText) => {
            // Filter out characters, extract numeric digits if IMEI
            const cleanDigits = decodedText.replace(/[^0-9]/g, '');
            const finalImei = cleanDigits.length >= 14 ? cleanDigits.slice(0, 15) : decodedText;

            // Play clean success beep
            try {
              const ctx = new (window.AudioContext || window.webkitAudioContext)();
              const osc = ctx.createOscillator();
              osc.frequency.setValueAtTime(800, ctx.currentTime);
              osc.connect(ctx.destination);
              osc.start();
              osc.stop(ctx.currentTime + 0.12);
            } catch (e) {}

            onScanSuccess(finalImei);
            handleClose();
          },
          (errorMessage) => {
            // ignore scan frame errors
          }
        );
      } catch (err) {
        if (isMounted) {
          console.error('Camera Scanner Error:', err);
          setScannerError(
            err?.name === 'NotAllowedError'
              ? 'Camera permission reject ho gaya. Meherbani farma kar browser setting se camera allow karein.'
              : 'Camera shuru nahi ho saka: ' + (err?.message || 'Unknown error')
          );
          setIsScanning(false);
        }
      }
    };

    // Small delay to ensure modal DOM is painted
    const timer = setTimeout(startScanner, 200);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      stopScanner();
    };
  }, [isOpen]);

  const stopScanner = async () => {
    try {
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
      }
    } catch (e) {
      console.warn('Scanner stop error:', e);
    }
  };

  const handleClose = async () => {
    await stopScanner();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div
        className="modal-dialog"
        style={{ maxWidth: 480 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title">
            <Camera size={18} color="var(--primary)" />
            <span>Camera Se {targetField} Barcode Scan Karein</span>
          </div>
          <button onClick={handleClose} className="btn btn-secondary btn-icon btn-sm">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ textAlign: 'center', padding: '16px 20px' }}>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 12 }}>
            Mobile dabba (Box) ke peeche mojood <strong>IMEI Barcode</strong> ko camera ke samnay layein.
          </p>

          <div
            style={{
              position: 'relative',
              width: '100%',
              minHeight: 260,
              background: '#000000',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              border: '2px solid var(--border-strong)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div id="imei-camera-viewport" style={{ width: '100%' }}></div>

            {/* Scanning guide overlay line */}
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '10%',
                right: '10%',
                height: '2px',
                background: 'linear-gradient(90deg, transparent, #38bdf8, #22c55e, transparent)',
                boxShadow: '0 0 8px #22c55e',
                pointerEvents: 'none',
                animation: 'pulseAnim 1.5s infinite',
              }}
            ></div>
          </div>

          {scannerError && (
            <div
              style={{
                marginTop: 12,
                padding: '10px 14px',
                background: 'var(--danger-light)',
                border: '1px solid var(--danger-border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--danger)',
                fontSize: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                textAlign: 'left',
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{scannerError}</span>
            </div>
          )}

          <div
            style={{
              marginTop: 14,
              fontSize: 11.5,
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Sparkles size={13} color="var(--primary)" />
            <span>Barcode milte hi IMEI khud ba khud input box mein likhi jayegi.</span>
          </div>
        </div>

        <div className="modal-footer">
          <button onClick={handleClose} className="btn btn-secondary btn-sm">
            <span>Cancel / Band Karein</span>
          </button>
        </div>
      </div>
    </div>
  );
}
