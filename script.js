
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

  // Kiểm tra các phần tử cần thiết
  if (!pageImage || !choiceButtons || !music || !stage) {
    console.error("Không tìm thấy các phần tử HTML cần thiết!");
    return;
  }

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
  // 3. QUẢN LÝ TRẠNG THÁI
  // ==========================================

  let currentPage = 0;
  let changingPage = false;

  // ==========================================
  // 4. PRELOAD ẢNH THÔNG MINH
  // ==========================================

  const imageCache = new Map();

  const allImages = [
    ...introPages,
    ...Object.values(destinations).map(item => item.image)
  ];

  function preloadImage(src, priority = "low") {

    // Nếu ảnh đã được tải hoặc đang tải thì dùng lại
    if (imageCache.has(src)) {
      return imageCache.get(src);
    }

    const promise = new Promise((resolve) => {

      const img = new Image();

      img.decoding = "async";

      if ("fetchPriority" in img) {
        img.fetchPriority = priority;
      }

      img.onload = async () => {

        // Giải mã ảnh trước khi hiển thị
        if (img.decode) {
          try {
            await img.decode();
          } catch (error) {
            // Tiếp tục nếu trình duyệt không hỗ trợ decode
          }
        }

        resolve(img);
      };

      img.onerror = () => {
        console.error("Không tải được ảnh:", src);
        resolve(null);
      };

      img.src = src;
    });

    imageCache.set(src, promise);

    return promise;
  }

  // Tải các ảnh còn lại lần lượt ở chế độ nền
  async function preloadRemainingImages() {

    for (const src of allImages) {

      if (imageCache.has(src)) continue;

      await preloadImage(src, "low");

    }

    console.log("Đã tải trước toàn bộ hình ảnh!");
  }

  // ==========================================
  // 5. HIỂN THỊ ẢNH
  // ==========================================

  async function displayImage(src) {

    const img = await preloadImage(
      src,
      "high"
    );

    if (!img) {
      return false;
    }

    pageImage.src = img.src;

    return true;
  }

  // ==========================================
  // 6. XỬ LÝ NHẠC
  // ==========================================

  // Ưu tiên tải nhạc
  music.preload = "auto";

  function setMusic(src) {

    // Không tải lại nếu vẫn đang sử dụng cùng một bài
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

        if (audioHint) {
          audioHint.classList.add("is-hidden");
        }

      })
      .catch(() => {

        if (audioHint) {
          audioHint.classList.remove("is-hidden");
        }

      });
  }

  // ==========================================
  // 7. HIỂN THỊ TRANG MỞ ĐẦU
  // ==========================================

  async function showIntro(index) {

    if (changingPage) return;

    changingPage = true;

    // YÊU CẦU TẢI NHẠC NGAY
    // Không chờ ảnh tải xong
    setMusic("1/m1.mp3");

    const src = introPages[index];

    const success = await displayImage(src);

    if (!success) {
      changingPage = false;
      return;
    }

    currentPage = index;

    // Chỉ hiện sáu nút ở trang 1.3
    choiceButtons.hidden = index !== 2;

    // Ẩn hitArea
    if (hitArea) {
      hitArea.hidden = true;
    }

    changingPage = false;
  }

  // ==========================================
  // 8. MỞ CÁC TRANG ĐƯỢC LỰA CHỌN
  // ==========================================

  async function openDestination(choiceNumber) {

    const destination = destinations[choiceNumber];

    if (!destination || changingPage) return;

    changingPage = true;

    // Tải và phát nhạc ngay khi chọn
    setMusic(destination.music);

    // Ảnh được tải song song với nhạc
    const success = await displayImage(destination.image);

    if (!success) {
      changingPage = false;
      return;
    }

    currentPage = choiceNumber + 2;

    choiceButtons.hidden = true;

    if (hitArea) {
      hitArea.hidden = true;
    }

    changingPage = false;
  }

  // ==========================================
  // 9. QUAY VỀ TRANG 1.3
  // ==========================================

  function returnToChoices() {

    showIntro(2);

  }

  // ==========================================
  // 10. CLICK CHUYỂN TRANG
  // ==========================================

  stage.addEventListener("click", (event) => {

    // Không xử lý nếu click vào sáu nút
    if (event.target.closest(".choice")) return;

    if (changingPage) return;

    const rect = stage.getBoundingClientRect();

    const clickX = event.clientX - rect.left;

    // 35% bên trái, 65% bên phải
    const isLeft = clickX <= rect.width * 0.35;

    // --------------------------------------
    // CLICK BÊN TRÁI: QUAY LẠI
    // --------------------------------------

    if (isLeft) {

      // Trang 2.1 đến 7.1 -> Trang 1.3
      if (currentPage >= 3) {

        returnToChoices();

      }

      // Trang 1.3 -> Trang 1.2
      else if (currentPage === 2) {

        showIntro(1);

      }

      // Trang 1.2 -> Trang 1.1
      else if (currentPage === 1) {

        showIntro(0);

      }

      return;
    }

    // --------------------------------------
    // CLICK BÊN PHẢI: ĐI TIẾP
    // --------------------------------------

    // Trang 1.1 -> Trang 1.2
    if (currentPage === 0) {

      showIntro(1);

    }

    // Trang 1.2 -> Trang 1.3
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

    if (changingPage) return;

    // Mũi tên trái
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

    // Mũi tên phải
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
  // 13. XỬ LÝ NHẤN ĐỂ NGHE NHẠC
  // ==========================================

  // Không dùng once:true
  // Cho phép nhấn nhiều lần nếu autoplay bị chặn

  document.addEventListener("pointerdown", () => {

    tryPlayMusic();

  });

  // ==========================================
  // 14. KHỞI ĐỘNG WEBSITE
  // ==========================================

  // Ưu tiên tải ảnh đầu tiên
  preloadImage(introPages[0], "high");

  // Hiển thị trang đầu và tải nhạc ngay
  showIntro(0).then(() => {

    // Sau khi trang đầu hiển thị,
    // bắt đầu tải những ảnh còn lại
    preloadRemainingImages();

  });

})();
