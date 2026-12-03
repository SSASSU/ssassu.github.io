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
  LOCAL_BASE_URL: "assets/images/gallery/"
};

// 사진을 추가할 때 아래 형식으로 한 줄씩 적는다.
// { id: "photo1", filename: "photo1.webp", date: "2026-12-04", story: "사진 이야기" },
const GALLERY_DATA = [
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
