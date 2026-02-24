(() => {
    'use strict';

    // DOM elements
    const urlInput = document.getElementById('url-input');
    const clearBtn = document.getElementById('clear-btn');
    const generateBtn = document.getElementById('generate-btn');
    const qrPlaceholder = document.getElementById('qr-placeholder');
    const qrOutput = document.getElementById('qr-output');
    const qrCard = document.getElementById('qr-card');
    const downloadBtn = document.getElementById('download-btn');
    const toast = document.getElementById('toast');

    let qrInstance = null;

    // === Input handling ===
    urlInput.addEventListener('input', () => {
        clearBtn.classList.toggle('visible', urlInput.value.length > 0);
    });

    clearBtn.addEventListener('click', () => {
        urlInput.value = '';
        clearBtn.classList.remove('visible');
        urlInput.focus();
    });

    // Enter key to generate
    urlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            generateBtn.click();
        }
    });

    // === QR Code generation ===
    generateBtn.addEventListener('click', () => {
        const url = urlInput.value.trim();

        if (!url) {
            showToast('Vui lòng nhập đường link');
            urlInput.focus();
            return;
        }

        // Basic URL validation
        if (!isValidURL(url)) {
            showToast('Đường link không hợp lệ');
            urlInput.focus();
            return;
        }

        try {
            // Clear previous QR
            qrOutput.innerHTML = '';

            // Create QR code using qrcodejs
            qrInstance = new QRCode(qrOutput, {
                text: url,
                width: 280,
                height: 280,
                colorDark: '#1a1d23',
                colorLight: '#ffffff',
                correctLevel: QRCode.CorrectLevel.H,
            });

            // Show QR, hide placeholder
            qrPlaceholder.style.display = 'none';
            qrOutput.classList.add('visible');
            qrCard.classList.add('has-qr');
            downloadBtn.disabled = false;

            showToast('Tạo mã QR thành công!');
        } catch (err) {
            console.error('QR generation error:', err);
            showToast('Có lỗi xảy ra, vui lòng thử lại');
        }
    });

    // === Download ===
    downloadBtn.addEventListener('click', () => {
        // qrcodejs creates both canvas and img, grab the canvas
        const canvas = qrOutput.querySelector('canvas');
        if (!canvas) {
            showToast('Chưa có mã QR để tải');
            return;
        }

        // Create higher resolution canvas for download
        const scale = 3;
        const size = 280 * scale;
        const hiResCanvas = document.createElement('canvas');
        hiResCanvas.width = size;
        hiResCanvas.height = size;
        const ctx = hiResCanvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(canvas, 0, 0, size, size);

        const link = document.createElement('a');
        link.download = 'qrcode.png';
        link.href = hiResCanvas.toDataURL('image/png');
        link.click();

        showToast('Đã tải xuống mã QR');
    });

    // === Helpers ===
    function isValidURL(string) {
        try {
            const url = new URL(string);
            return url.protocol === 'http:' || url.protocol === 'https:';
        } catch {
            return false;
        }
    }

    let toastTimeout;
    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    }
})();
