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
// FIREBASE AND FORMSPREE
// ONLINE VISITOR COMMENTS
// ==============================

const feedbackForm = document.querySelector("#feedback");

if (feedbackForm) {
  const statusMessage = document.querySelector("#status");
  const commentList = document.querySelector("#comment-list");
  const commentCount = document.querySelector("#comment-count");

  const submitButton = feedbackForm.querySelector('button[type="submit"]');

  const resetButton = feedbackForm.querySelector('button[type="reset"]');

  let isSubmitting = false;

  // Firebase configuration

  const firebaseConfig = {
    apiKey: "AIzaSyBF_VExdgAGrUhVtHMveXQRs-YloAKNtYo",
    authDomain: "haikal-portfolio.firebaseapp.com",
    projectId: "haikal-portfolio",
    storageBucket: "haikal-portfolio.firebasestorage.app",
    messagingSenderId: "521651795107",
    appId: "1:521651795107:web:f466ff108c1ea8b10abb16",
  };

  // Connect to Firebase

  const database = Promise.all([
    import("https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js"),
  ]).then(([firebaseApp, firestore]) => {
    const app = firebaseApp.initializeApp(firebaseConfig);

    const db = firestore.getFirestore(app);

    return {
      db: db,
      firestore: firestore,
    };
  });

  // ==============================
  // DISPLAY APPROVED COMMENTS
  // ==============================

  database
    .then(({ db, firestore }) => {
      const commentsQuery = firestore.query(
        firestore.collection(db, "comments"),
        firestore.where("approved", "==", true),
        firestore.limit(100),
      );

      firestore.onSnapshot(
        commentsQuery,

        function (snapshot) {
          const comments = snapshot.docs
            .map(function (document) {
              return document.data();
            })
            .sort(function (a, b) {
              return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
            });

          commentList.replaceChildren();

          if (comments.length === 0) {
            commentCount.textContent =
              "No published comments yet. Be the first to leave feedback!";

            return;
          }

          commentCount.textContent =
            comments.length +
            (comments.length === 1
              ? " published comment"
              : " published comments");

          comments.forEach(function (comment) {
            const card = document.createElement("article");

            card.className = "comment-card";

            // Visitor avatar

            const avatar = document.createElement("div");

            avatar.className = "comment-avatar";

            avatar.textContent = comment.name.charAt(0).toUpperCase();

            avatar.setAttribute("aria-hidden", "true");

            // Comment content

            const content = document.createElement("div");

            content.className = "comment-content";

            // Visitor name

            const name = document.createElement("h3");

            name.textContent = comment.name;

            // Submission date

            const date = document.createElement("p");

            date.className = "comment-date";

            date.textContent = comment.createdAt
              ? comment.createdAt.toDate().toLocaleDateString("en-MY", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "";

            // Website rating

            const rating = document.createElement("span");

            rating.className = "comment-rating";

            rating.textContent = comment.rating;

            // Visitor message

            const message = document.createElement("p");

            message.className = "comment-message";

            message.textContent = comment.message;

            // Assemble comment card

            content.appendChild(name);
            content.appendChild(date);
            content.appendChild(rating);
            content.appendChild(message);

            card.appendChild(avatar);
            card.appendChild(content);

            commentList.appendChild(card);
          });
        },

        function (error) {
          console.error("Comment loading error:", error);

          commentCount.textContent = "Unable to load comments right now.";
        },
      );
    })

    .catch(function (error) {
      console.error("Firebase connection error:", error);

      commentCount.textContent = "Unable to connect to the comments database.";
    });

  // ==============================
  // SUBMIT VISITOR FEEDBACK
  // ==============================

  feedbackForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const formData = new FormData(feedbackForm);

    const name = String(formData.get("name")).trim();

    const rating = String(formData.get("rating"));

    const message = String(formData.get("message")).trim();

    // Validate feedback

    if (!name || !message) {
      statusMessage.className = "error";

      statusMessage.textContent = "Please enter your name and comment.";

      return;
    }

    // Disable buttons during submission

    isSubmitting = true;

    submitButton.disabled = true;

    resetButton.disabled = true;

    submitButton.textContent = "Sending...";

    statusMessage.className = "";

    statusMessage.textContent = "Submitting your feedback...";

    try {
      // Send feedback to both services

      const results = await Promise.allSettled([
        // Save public comment to Firebase

        database.then(({ db, firestore }) => {
          return firestore.addDoc(firestore.collection(db, "comments"), {
            name: name,
            rating: rating,
            message: message,
            createdAt: firestore.serverTimestamp(),
            approved: false,
          });
        }),

        // Send private feedback through Formspree

        fetch("https://formspree.io/f/xwlodbav", {
          method: "POST",

          body: formData,

          headers: {
            Accept: "application/json",
          },
        }).then(function (response) {
          if (!response.ok) {
            throw new Error("Formspree submission failed");
          }

          return response;
        }),
      ]);

      const commentSaved = results[0].status === "fulfilled";

      const emailSent = results[1].status === "fulfilled";

      // Both submissions successful

      if (commentSaved && emailSent) {
        feedbackForm.reset();

        statusMessage.className = "success";

        statusMessage.textContent =
          "Thank you! Your feedback has been submitted successfully. " +
          "Your comment will appear after approval.";
      }

      // Firebase successful, Formspree failed
      else if (commentSaved) {
        feedbackForm.reset();

        statusMessage.className = "error";

        statusMessage.textContent =
          "Your comment was saved and is awaiting approval, " +
          "but the email notification could not be sent.";
      }

      // Formspree successful, Firebase failed
      else if (emailSent) {
        feedbackForm.reset();

        statusMessage.className = "error";

        statusMessage.textContent =
          "Your private feedback was sent, but your public " +
          "comment could not be saved.";
      }

      // Both submissions failed
      else {
        statusMessage.className = "error";

        statusMessage.textContent =
          "Unable to submit feedback. Please try again.";

        console.error("Submission errors:", results);
      }
    } catch (error) {
      console.error("Feedback error:", error);

      statusMessage.className = "error";

      statusMessage.textContent = "Something went wrong. Please try again.";
    } finally {
      isSubmitting = false;

      submitButton.disabled = false;

      resetButton.disabled = false;

      submitButton.textContent = "Submit Feedback";
    }
  });

  // ==============================
  // CLEAR FORM STATUS
  // ==============================

  feedbackForm.addEventListener("reset", function () {
    if (!isSubmitting) {
      statusMessage.textContent = "";

      statusMessage.className = "";
    }
  });
}
