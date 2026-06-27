let map;
let userLat, userLng;

function startApp() {
  navigator.geolocation.getCurrentPosition(pos => {

    userLat = pos.coords.latitude;
    userLng = pos.coords.longitude;

    document.getElementById("location").innerText =
      `📍 موقعك تم تحديده`;

    initMap(userLat, userLng);
    loadMosques(userLat, userLng);
    loadPrayerTimes(userLat, userLng);

  }, () => {
    alert("فعل GPS باش يخدم الموقع");
  });
}

/* MAP */
function initMap(lat, lng) {
  map = L.map('map').setView([lat, lng], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: 'OpenStreetMap'
  }).addTo(map);

  L.marker([lat, lng]).addTo(map)
    .bindPopup("📍 أنت هنا");
}

/* PRAYER TIMES */
function loadPrayerTimes(lat, lng) {

  fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lng}&method=2`)
    .then(res => res.json())
    .then(data => {

      let t = data.data.timings;

      document.getElementById("prayer-times").innerHTML = `
        🕋 الفجر: ${t.Fajr}<br>
        ☀️ الظهر: ${t.Dhuhr}<br>
        🌤 العصر: ${t.Asr}<br>
        🌅 المغرب: ${t.Maghrib}<br>
        🌙 العشاء: ${t.Isha}
      `;
    });
}

/* OPEN DIRECTIONS */
function openDirections(lat, lng) {
  const url = `https://www.google.com/maps/dir/${userLat},${userLng}/${lat},${lng}`;
  window.open(url, "_blank");
}

/* MOSQUES */
function loadMosques(lat, lng) {

  const query = `
    [out:json];
    node
      ["amenity"="place_of_worship"]
      (around:4000,${lat},${lng});
    out;
  `;

  fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    body: query
  })
  .then(res => res.json())
  .then(data => {

    let list = document.getElementById("list");
    list.innerHTML = "";

    data.elements.forEach(el => {

      let name = el.tags.name || "جامع";

      L.marker([el.lat, el.lon])
        .addTo(map)
        .bindPopup(`
          🕌 ${name}<br><br>
          <button onclick="openDirections(${el.lat},${el.lon})">
            🚗 الاتجاهات
          </button>
        `);

      list.innerHTML += `
        <div class="card">
          🕌 ${name}<br><br>
          <button onclick="openDirections(${el.lat},${el.lon})">
            🚗 الاتجاهات
          </button>
        </div>
      `;
    });

  });
}