import React, { useState, useEffect, useRef } from 'react';
import { Scan } from 'lucide-react';
import './BarcodeScanner.css';

function BarcodeScanner({ onBarcodeScanned }) {
    const [barcode, setBarcode] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const barcodeBuffer = useRef('');
    const lastKeyTime = useRef(0);
    const scanTimeout = useRef(null);

    useEffect(() => {
        const handleKeyPress = (e) => {
            const currentTime = new Date().getTime();
            const timeDiff = currentTime - lastKeyTime.current;

            // If time between keystrokes is less than 50ms, it's likely a barcode scanner
            if (timeDiff < 50) {
                e.preventDefault();

                if (e.key === 'Enter') {
                    // Barcode scan complete
                    if (barcodeBuffer.current.length > 0) {
                        setIsScanning(true);
                        onBarcodeScanned(barcodeBuffer.current);
                        barcodeBuffer.current = '';

                        // Visual feedback
                        setTimeout(() => setIsScanning(false), 500);
                    }
                } else if (e.key.length === 1) {
                    // Add character to buffer
                    barcodeBuffer.current += e.key;
                }
            } else {
                // Reset buffer if too much time has passed
                barcodeBuffer.current = e.key.length === 1 ? e.key : '';
            }

            lastKeyTime.current = currentTime;

            // Clear buffer after 100ms of inactivity
            clearTimeout(scanTimeout.current);
            scanTimeout.current = setTimeout(() => {
                barcodeBuffer.current = '';
            }, 100);
        };

        window.addEventListener('keypress', handleKeyPress);

        return () => {
            window.removeEventListener('keypress', handleKeyPress);
            clearTimeout(scanTimeout.current);
        };
    }, [onBarcodeScanned]);

    const handleManualSubmit = (e) => {
        e.preventDefault();
        if (barcode.trim()) {
            onBarcodeScanned(barcode.trim());
            setBarcode('');
        }
    };

    return (
        <div className={`barcode-scanner ${isScanning ? 'scanning' : ''}`}>
            <div className="scanner-icon">
                <Scan size={32} />
            </div>
            <div className="scanner-content">
                <h3>Barcode Scanner</h3>
                <p className="scanner-status">
                    {isScanning ? 'Scanning...' : 'Ready to scan'}
                </p>
                <form onSubmit={handleManualSubmit} className="manual-barcode">
                    <input
                        type="text"
                        className="input"
                        placeholder="Or enter barcode manually..."
                        value={barcode}
                        onChange={(e) => setBarcode(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary">
                        Add
                    </button>
                </form>
            </div>
        </div>
    );
}

export default BarcodeScanner;
