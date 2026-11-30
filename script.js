// ==============================
// MOBILE NAVIGATION MENU
// ==============================

const menuButton = document.querySelector(".menu");
const navigation = document.querySelector("nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", function () {
    const isOpen = navigation.classList.toggle("open");

    menuButton.setAttribute("aria-expanded", isOpen);

    menuButton.textContent = isOpen ? "Close" : "Menu";
  });
}

// ==============================
// PROJECT GALLERY
// ==============================

const projectButtons = document.querySelectorAll("[data-gallery]");

projectButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const galleryId = button.dataset.gallery;

    const gallery = document.getElementById(galleryId);

    if (gallery) {
      gallery.showModal();
    }
  });
});

// ==============================
// CLOSE PROJECT GALLERY
// ==============================

const closeButtons = document.querySelectorAll("[data-close]");

closeButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const gallery = button.closest("dialog");

    if (gallery) {
      gallery.close();
    }
  });
});

// Close gallery when clicking outside

const galleries = document.querySelectorAll(".gallery");

galleries.forEach(function (gallery) {
  gallery.addEventListener("click", function (event) {
    const rect = gallery.getBoundingClientRect();

    const clickedOutside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;

    if (event.target === gallery && clickedOutside) {
      gallery.close();
    }
  });
});

// ==============================
// OPEN SCREENSHOTS IN FULL SIZE
// ==============================

const screenshots = document.querySelectorAll(".gallery-grid img");

screenshots.forEach(function (image) {
  image.style.cursor = "zoom-in";

  image.addEventListener("click", function () {
    window.open(image.src, "_blank", "noopener");
  });
});

// ==============================
// ANIMATION PLAY AND PAUSE
// ==============================

const motionButton = document.querySelector("#motion");
const animationStage = document.querySelector(".stage");

if (motionButton && animationStage) {
  motionButton.addEventListener("click", function () {
    const isPaused = animationStage.classList.toggle("paused");

    motionButton.textContent = isPaused ? "Play animation" : "Pause animation";
  });
}

// ==============================
// AUTOMATIC YOUTUBE VIDEO TITLE
// ==============================

const firstTitle = document.getElementById("video-title-1");

if (firstTitle) {
  const videoURL = "https://www.youtube.com/watch?v=LLnkQWRucNo";

  const apiURL =
    "https://www.youtube.com/oembed?url=" +
    encodeURIComponent(videoURL) +
    "&format=json";

  fetch(apiURL)
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Video title unavailable");
      }

      return response.json();
    })

    .then(function (data) {
      if (data.title) {
        firstTitle.textContent = data.title;

        const iframe = firstTitle.parentElement.querySelector("iframe");

        if (iframe) {
          iframe.title = data.title;
        }
      }
    })

    .catch(function () {
      console.log("Unable to retrieve the video title.");
    });
}

// ==============================
// FEEDBACK FORM
// ==============================

const feedbackForm = document.querySelector("#feedback");

if (feedbackForm) {
  const statusMessage = document.querySelector("#status");

  feedbackForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const feedback = {
      name: document.querySelector("#name").value,

      email: document.querySelector("#email").value,

      gender: document.querySelector("#gender").value,

      rating: document.querySelector("#rating").value,

      message: document.querySelector("#message").value,

      date: new Date().toLocaleString(),
    };

    try {
      const savedFeedback = JSON.parse(
        localStorage.getItem("portfolio-feedback") || "[]",
      );

      savedFeedback.push(feedback);

      localStorage.setItem("portfolio-feedback", JSON.stringify(savedFeedback));

      feedbackForm.reset();

      statusMessage.textContent =
        "Thank you! Your feedback has been saved in this browser.";
    } catch (error) {
      statusMessage.textContent =
        "Unable to save your feedback. Please try again.";
    }
  });

  feedbackForm.addEventListener("reset", function () {
    statusMessage.textContent = "";
  });
}
