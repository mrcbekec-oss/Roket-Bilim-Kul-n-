document.addEventListener('DOMContentLoaded', () => {
    const flightForm = document.getElementById('flight-form');
    const dropZone = document.getElementById('drop-zone');
    const circuitUpload = document.getElementById('circuit-upload');
    const circuitPreview = document.getElementById('circuit-preview');
    const uploadContent = document.getElementById('upload-content');
    const rocketIcon = document.querySelector('.rocket-icon-sim');

    // --- Uçuş Hesaplama Mantığı ---
    flightForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Girdileri al
        const weightGram = parseFloat(document.getElementById('rocket-weight').value);
        const thrust = parseFloat(document.getElementById('motor-thrust').value);
        const burnTime = parseFloat(document.getElementById('burn-time').value);
        const dragCoeff = parseFloat(document.getElementById('rocket-drag').value);

        // Birim dönüşümleri (gram -> kg)
        const mass = weightGram / 1000;
        const g = 9.81;

        // Basitleştirilmiş Fizik Modeli
        // 1. Yanma Evresi (Thrust Phase)
        const netForce = thrust - (mass * g);
        if (netForce <= 0) {
            alert('İtki gücü ağırlıktan küçük! Roket havalanamaz.');
            return;
        }

        const acceleration = netForce / mass;
        const velocityAtBurnout = acceleration * burnTime;
        const altitudeAtBurnout = 0.5 * acceleration * Math.pow(burnTime, 2);

        // 2. Serbest Çıkış Evresi (Coasting Phase)
        // v^2 = u^2 + 2as => 0 = v_b^2 - 2gh => h = v_b^2 / 2g
        const coastingAltitude = Math.pow(velocityAtBurnout, 2) / (2 * g);
        
        // Toplam Değerler
        const maxAltitude = altitudeAtBurnout + coastingAltitude;
        const maxSpeed = velocityAtBurnout;
        
        // Zaman hesaplama (Çıkış süresi + Yanma süresi)
        const coastingTime = velocityAtBurnout / g;
        const totalFlightTime = burnTime + coastingTime + (Math.sqrt(2 * maxAltitude / 1.5)); // + İniş (Tahmini parachute)

        // UI Güncelleme
        updateResults(maxAltitude, maxSpeed, totalFlightTime);
        animateRocket(maxAltitude);
    });

    function updateResults(alt, speed, time) {
        document.getElementById('res-altitude').innerHTML = `${alt.toFixed(1)} <span>m</span>`;
        document.getElementById('res-speed').innerHTML = `${speed.toFixed(1)} <span>m/s</span>`;
        document.getElementById('res-duration').innerHTML = `${(time / 60).toFixed(1)} <span>dk</span>`;
    }

    function animateRocket(altitude) {
        // Sembolik animasyon
        rocketIcon.style.transition = 'all 2s cubic-bezier(0.17, 0.67, 0.83, 0.67)';
        rocketIcon.style.bottom = '80%';
        rocketIcon.style.left = '50%';
        rocketIcon.style.transform = 'rotate(-45deg) scale(1.5)';

        setTimeout(() => {
            rocketIcon.style.bottom = '10px';
            rocketIcon.style.left = '80%';
            rocketIcon.style.transform = 'rotate(135deg) scale(1)';
        }, 3000);
    }

    // --- Fotoğraf Yükleme Mantığı ---
    dropZone.addEventListener('click', () => circuitUpload.click());

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = 'var(--primary)';
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.style.borderColor = 'var(--glass-border)';
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        handleFile(file);
    });

    circuitUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        handleFile(file);
    });

    function handleFile(file) {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                circuitPreview.src = e.target.result;
                circuitPreview.style.display = 'block';
                uploadContent.style.display = 'none';
            };
            reader.readAsDataURL(file);
        }
    }
});
