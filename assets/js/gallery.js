/**
 * 갤러리 데이터 및 Cloudflare CDN 연동 설정
 * 
 * TODO: Cloudflare CDN 연동 시 아래 설정을 변경하세요.
 * 1. USE_CDN 을 true 로 변경
 * 2. CDN_BASE_URL 에 Cloudflare CDN 도메인 입력 (예: "https://cdn.yourdomain.com/photos/")
 */
const GALLERY_CONFIG = {
  USE_CDN: false,
  CDN_BASE_URL: "", 
  LOCAL_BASE_URL: "docs/" // 현재 docs 폴더의 시안 이미지를 임시로 사용
};

// 갤러리 목업 데이터
const GALLERY_DATA = [
  {
    id: "photo1",
    filename: "photo1.png",
    date: "2026-06-15",
    story: "빛과 그림자가 만들어내는 완벽한 대비. 이 순간을 포착하기 위해 오랜 시간을 기다렸습니다. 일상의 작은 틈새에서 발견한 특별한 아름다움입니다."
  },
  {
    id: "photo2",
    filename: "photo2.png",
    date: "2026-06-16",
    story: "도심 속에서 발견한 고요한 순간. 바쁘게 흘러가는 시간 속에서도 잠시 멈춰서서 주변을 둘러보면, 평소에는 보이지 않던 새로운 풍경들이 우리를 맞이합니다."
  }
];

(function() {
  const galleryGrid = document.getElementById("gallery-grid");

  // 이미지 URL을 결정하는 함수 (CDN or Local)
  function getImageUrl(filename) {
    if (GALLERY_CONFIG.USE_CDN && GALLERY_CONFIG.CDN_BASE_URL) {
      return GALLERY_CONFIG.CDN_BASE_URL + filename;
    }
    return GALLERY_CONFIG.LOCAL_BASE_URL + filename;
  }

  function formatDate(dateString) {
    const d = new Date(dateString);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  }

  function renderGallery() {
    if (!galleryGrid) return;
    
    if (GALLERY_DATA.length === 0) {
      galleryGrid.innerHTML = `<p class="empty">등록된 사진이 없습니다.</p>`;
      return;
    }

    const html = GALLERY_DATA.map(item => {
      const imageUrl = getImageUrl(item.filename);
      return `
        <article class="gallery-card">
          <div class="gallery-image-wrapper">
            <img src="${imageUrl}" alt="Gallery photo ${item.id}" class="gallery-image" loading="lazy" />
          </div>
          <div class="gallery-content">
            <div class="gallery-date">${formatDate(item.date)}</div>
            <p class="gallery-story">${item.story}</p>
          </div>
        </article>
      `;
    }).join("");

    galleryGrid.innerHTML = html;
  }

  document.addEventListener("DOMContentLoaded", renderGallery);
})();
