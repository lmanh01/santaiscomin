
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
  // 3. TRẠNG THÁI TRANG HIỆN TẠI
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


  // ==========================================
  // 4. XỬ LÝ NHẠC
  // ==========================================

  function setMusic(src) {

    // Không khởi động lại nếu vẫn cùng một bài
    if (music.dataset.src !== src) {

      music.pause();

      music.src = src;
      music.dataset.src = src;

      music.load();
    }

    tryPlayMusic();
  }


  function tryPlayMusic() {

    music.play()
      .then(() => {

        audioHint.classList.add("is-hidden");

      })
      .catch(() => {

        audioHint.classList.remove("is-hidden");

      });

  }


  // ==========================================
  // 5. HIỂN THỊ CÁC TRANG MỞ ĐẦU
  // ==========================================

  function showIntro(index) {

    currentPage = index;

    pageImage.src = introPages[index];

    // Chỉ hiện sáu nút tại trang 1.3
    choiceButtons.hidden = index !== 2;

    // Ẩn lớp hitArea vì đã dùng stage để bắt click
    hitArea.hidden = true;

    // Giữ nguyên nhạc m1.mp3
    setMusic("1/m1.mp3");

  }


  // ==========================================
  // 6. MỞ CÁC TRANG ĐƯỢC LỰA CHỌN
  // ==========================================

  function openDestination(choiceNumber) {

    const destination = destinations[choiceNumber];

    if (!destination) return;

    currentPage = choiceNumber + 2;

    pageImage.src = destination.image;

    choiceButtons.hidden = true;
    hitArea.hidden = true;

    // Phát nhạc riêng của trang được chọn
    setMusic(destination.music);

  }


  // ==========================================
  // 7. QUAY VỀ TRANG 1.3
  // ==========================================

  function returnToChoices() {

    showIntro(2);

  }


  // ==========================================
  // 8. ĐIỀU KHIỂN CHUYỂN TRANG
  // ==========================================

  stage.addEventListener("click", (event) => {

    // Nếu click vào một trong sáu nút thì không xử lý ở đây
    if (event.target.closest(".choice")) return;

    const rect = stage.getBoundingClientRect();

    const clickX = event.clientX - rect.left;

    // Xác định vùng click trái (35%) và phải (65%)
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

      // Trang 1.1: không quay lại nữa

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

    // Các trang còn lại không chuyển khi click bên phải

  });


  // ==========================================
  // 9. XỬ LÝ SÁU NÚT LỰA CHỌN
  // ==========================================

  choiceButtons.addEventListener("click", (event) => {

    const button = event.target.closest(".choice");

    if (!button) return;

    const choiceNumber = Number(button.dataset.choice);

    openDestination(choiceNumber);

  });


  // ==========================================
  // 10. HỖ TRỢ PHÍM BÀN PHÍM
  // ==========================================

  document.addEventListener("keydown", (event) => {

    // Mũi tên trái: quay lại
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


    // Mũi tên phải: đi tiếp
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
  // 11. HỖ TRỢ AUTOPLAY NHẠC
  // ==========================================

  document.addEventListener("pointerdown", () => {

    tryPlayMusic();

  }, { once: true });


  // ==========================================
  // 12. KHỞI ĐỘNG WEBSITE
  // ==========================================

  showIntro(0);

})();
