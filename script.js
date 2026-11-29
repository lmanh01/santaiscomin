
(() => {
  "use strict";

  // ==========================================
  // 1. KHAI BÁO CÁC PHẦN TỬ HTML
  // ==========================================

  const pageImage = document.getElementById("page-image");
  const choiceButtons = document.getElementById("choice-buttons");
  const hitArea = document.getElementById("page-hit-area");
  const music = document.getElementById("background-music");
  const audioHint = document.getElementById("audio-hint");
  const stage = document.getElementById("stage");

  // ==========================================
  // 2. ĐƯỜNG DẪN ẢNH VÀ NHẠC
  // ==========================================

  const introPages = [
    "1/1.1.png",
    "1/1.2.png",
    "1/1.3.png"
  ];

  const destinations = {
    1: {
      image: "2/2.1.png",
      music: "2/m2.mp3"
    },
    2: {
      image: "3/3.1.png",
      music: "3/m3.mp3"
    },
    3: {
      image: "4/4.1.png",
      music: "4/m4.mp3"
    },
    4: {
      image: "5/5.1.png",
      music: "5/m5.mp3"
    },
    5: {
      image: "6/6.1.png",
      music: "6/m6.mp3"
    },
    6: {
      image: "7/7.1.png",
      music: "7/m7.mp3"
    }
  };

  // ==========================================
  // 3. PRELOAD TOÀN BỘ HÌNH ẢNH
  // ==========================================

  const imageCache = new Map();

  const allImages = [
    ...introPages,
    ...Object.values(destinations).map(item => item.image)
  ];

  function preloadImage(src) {
    if (imageCache.has(src)) {
      return imageCache.get(src);
    }

    const promise = new Promise((resolve) => {
      const img = new Image();

      img.onload = async () => {
        // Giải mã ảnh trước khi hiển thị nếu trình duyệt hỗ trợ
        if (img.decode) {
          try {
            await img.decode();
          } catch (error) {
            // Ảnh vẫn có thể hiển thị dù decode thất bại
          }
        }

        resolve(img);
      };

      img.onerror = () => {
        console.warn("Không tải được ảnh:", src);
        resolve(null);
      };

      img.src = src;
    });

    imageCache.set(src, promise);
    return promise;
  }

  // Bắt đầu tải ảnh ngay khi website khởi động
  function preloadAllImages() {
    allImages.forEach(src => preloadImage(src));
  }

  // ==========================================
  // 4. TRẠNG THÁI TRANG HIỆN TẠI
  // ==========================================

  // 0 = 1.1
  // 1 = 1.2
  // 2 = 1.3
  // 3 = 2.1
  // 4 = 3.1
  // 5 = 4.1
  // 6 = 5.1
  // 7 = 6.1
  // 8 = 7.1

  let currentPage = 0;

  // Tránh nhiều thao tác chuyển trang chồng lên nhau
  let changingPage = false;

  // ==========================================
  // 5. XỬ LÝ NHẠC
  // ==========================================

  function setMusic(src) {

    // Không tải lại bài nhạc nếu vẫn cùng một bài
    if (music.dataset.src !== src) {

      music.pause();

      music.src = src;
      music.dataset.src = src;

      music.load();
    }

    tryPlayMusic();
  }

  function tryPlayMusic() {

    if (!music.src) return;

    music.play()
      .then(() => {
        audioHint.classList.add("is-hidden");
      })
      .catch(() => {
        audioHint.classList.remove("is-hidden");
      });
  }

  // ==========================================
  // 6. HIỂN THỊ ẢNH
  // ==========================================

  async function displayImage(src) {

    const cachedImage = await preloadImage(src);

    if (!cachedImage) {
      console.error("Ảnh không thể hiển thị:", src);
      return false;
    }

    pageImage.src = cachedImage.src;

    return true;
  }

  // ==========================================
  // 7. HIỂN THỊ CÁC TRANG MỞ ĐẦU
  // ==========================================

  async function showIntro(index) {

    if (changingPage) return;

    changingPage = true;

    const src = introPages[index];

    const success = await displayImage(src);

    if (!success) {
      changingPage = false;
      return;
    }

    currentPage = index;

    choiceButtons.hidden = index !== 2;
    hitArea.hidden = true;

    // Giữ nguyên nhạc m1.mp3
    setMusic("1/m1.mp3");

    changingPage = false;
  }

  // ==========================================
  // 8. MỞ CÁC TRANG ĐƯỢC LỰA CHỌN
  // ==========================================

  async function openDestination(choiceNumber) {

    const destination = destinations[choiceNumber];

    if (!destination || changingPage) return;

    changingPage = true;

    // Bắt đầu tải và phát nhạc độc lập với ảnh
    setMusic(destination.music);

    const success = await displayImage(destination.image);

    if (!success) {
      changingPage = false;
      return;
    }

    currentPage = choiceNumber + 2;

    choiceButtons.hidden = true;
    hitArea.hidden = true;

    changingPage = false;
  }

  // ==========================================
  // 9. QUAY VỀ TRANG 1.3
  // ==========================================

  function returnToChoices() {
    showIntro(2);
  }

  // ==========================================
  // 10. ĐIỀU KHIỂN CHUYỂN TRANG
  // ==========================================

  stage.addEventListener("click", (event) => {

    if (event.target.closest(".choice")) return;
    if (changingPage) return;

    const rect = stage.getBoundingClientRect();
    const clickX = event.clientX - rect.left;

    const isLeft = clickX <= rect.width * 0.35;

    // --------------------------------------
    // CLICK BÊN TRÁI: QUAY LẠI
    // --------------------------------------

    if (isLeft) {

      if (currentPage >= 3) {
        returnToChoices();
      }

      else if (currentPage === 2) {
        showIntro(1);
      }

      else if (currentPage === 1) {
        showIntro(0);
      }

      return;
    }

    // --------------------------------------
    // CLICK BÊN PHẢI: ĐI TIẾP
    // --------------------------------------

    if (currentPage === 0) {
      showIntro(1);
    }

    else if (currentPage === 1) {
      showIntro(2);
    }

  });

  // ==========================================
  // 11. XỬ LÝ SÁU NÚT LỰA CHỌN
  // ==========================================

  choiceButtons.addEventListener("click", (event) => {

    const button = event.target.closest(".choice");

    if (!button) return;

    const choiceNumber = Number(button.dataset.choice);

    openDestination(choiceNumber);

  });

  // ==========================================
  // 12. HỖ TRỢ PHÍM BÀN PHÍM
  // ==========================================

  document.addEventListener("keydown", (event) => {

    if (event.key === "ArrowLeft") {

      if (currentPage >= 3) {
        returnToChoices();
      }

      else if (currentPage === 2) {
        showIntro(1);
      }

      else if (currentPage === 1) {
        showIntro(0);
      }

    }

    if (event.key === "ArrowRight") {

      if (currentPage === 0) {
        showIntro(1);
      }

      else if (currentPage === 1) {
        showIntro(2);
      }

    }

  });

  // ==========================================
  // 13. HỖ TRỢ AUTOPLAY NHẠC
  // ==========================================

  document.addEventListener("pointerdown", () => {
    tryPlayMusic();
  }, { once: true });

  // ==========================================
  // 14. KHỞI ĐỘNG WEBSITE
  // ==========================================

  // Bắt đầu preload ảnh
  preloadAllImages();

  // Hiển thị trang đầu tiên
  showIntro(0);

})();
