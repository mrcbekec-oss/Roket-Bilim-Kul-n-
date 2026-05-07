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
        const diameterMM = parseFloat(document.getElementById('rocket-diameter').value);
        const dragCoeff = parseFloat(document.getElementById('rocket-drag').value);

        // Birim dönüşümleri
        const mass = weightGram / 1000;
        const radiusM = (diameterMM / 2) / 1000;
        const area = Math.PI * Math.pow(radiusM, 2);
        const g = 9.81;
        const airDensity = 1.225; // kg/m^3 (Deniz seviyesi)

        // Simülasyon Değişkenleri
        let altitude = 0;
        let velocity = 0;
        let time = 0;
        let dt = 0.01; // Zaman adımı (10ms)
        let maxSpeed = 0;
        let totalFlightTime = 0;

        // --- 1. Yanma Evresi (Thrust Phase) ---
        while (time <= burnTime) {
            const dragForce = 0.5 * airDensity * Math.pow(velocity, 2) * dragCoeff * area;
            const netForce = thrust - (mass * g) - dragForce;
            const acceleration = netForce / mass;

            velocity += acceleration * dt;
            altitude += velocity * dt;
            time += dt;

            if (velocity > maxSpeed) maxSpeed = velocity;
            if (altitude < 0) { altitude = 0; break; }
        }

        // --- 2. Serbest Çıkış Evresi (Coasting Phase) ---
        while (velocity > 0) {
            const dragForce = 0.5 * airDensity * Math.pow(velocity, 2) * dragCoeff * area;
            const netForce = -(mass * g) - dragForce;
            const acceleration = netForce / mass;

            velocity += acceleration * dt;
            altitude += velocity * dt;
            time += dt;

            if (velocity > maxSpeed) maxSpeed = velocity;
        }

        const maxAltitude = altitude;

        // --- 3. İniş Evresi (Tahmini Parachute) ---
        // Basit bir model: Paraşütle iniş hızı yaklaşık 5 m/s varsayalım
        const descentSpeed = 5; 
        const descentTime = maxAltitude / descentSpeed;
        totalFlightTime = time + descentTime;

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
