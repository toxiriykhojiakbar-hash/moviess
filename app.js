const modal = document.getElementById("modal");
const videoList = document.getElementById("videoList");

const homeSection = document.getElementById("homeSection");
const addedSection = document.getElementById("addedSection");

// вкладки
function showHome() {
  homeSection.classList.remove("hidden");
  addedSection.classList.add("hidden");
}

function showAdded() {
  homeSection.classList.add("hidden");
  addedSection.classList.remove("hidden");
  loadVideos();
}

// открыть модалку
function openModal() {
  modal.showModal();
}

// ЗАГРУЗКА
async function uploadVideo() {
  const video = document.getElementById("videoFile").files[0];
  const subtitle = document.getElementById("subtitleFile").files[0];
  const quality = document.getElementById("quality").value;

  if (!video) {
    alert("Выбери видео!");
    return;
  }

  const formData = new FormData();
  formData.append("video", video);
  if (subtitle) formData.append("subtitle", subtitle);
  formData.append("quality", quality);

  try {
    const res = await fetch("http://localhost:3000/upload", {
      method: "POST",
      body: formData
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Ошибка");
      return;
    }

    modal.close();
    showAdded();

  } catch (err) {
    console.error(err);
    alert("Сервер не отвечает");
  }
}

// ПОЛУЧИТЬ ВИДЕО
async function loadVideos() {
  const res = await fetch("http://localhost:3000/videos");
  const videos = await res.json();

  videoList.innerHTML = "";

  videos.forEach(v => {
    const div = document.createElement("div");

    div.innerHTML = `
      <div class="card bg-base-100 shadow-xl">
        <div class="card-body">
          <video controls class="w-full">
            <source src="${v.src}" type="video/mp4">
            ${
              v.subtitle
                ? `<track src="${v.subtitle}" kind="subtitles" srclang="ru" label="Русские" default>`
                : ""
            }
          </video>
          <p>Качество: ${v.quality}p</p>
        </div>
      </div>
    `;

    videoList.appendChild(div);
  });
}