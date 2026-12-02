// ------------------------------------
// 1. FORM ELEMENTS
// ------------------------------------

const form = document.getElementById("feedbackForm");
const standardSelect = document.getElementById("Standard");
const divisionSelect = document.getElementById("Division");
const thankYouModal = document.getElementById("thankYouModal");
const submitBtn = document.getElementById("submitBtn");

// ------------------------------------
// 2. DIVISION DROPDOWN
// ------------------------------------

standardSelect.addEventListener("change", function () {
    const selectedStandard = standardSelect.value;
    const classNumber = Number(selectedStandard);

    let divisions = [];

    divisionSelect.innerHTML =
        '<option value="" disabled selected>Select Division</option>';

    // Nursery to Grade 3
    if (
        ["Nursery", "LKG", "UKG", "Jr. KG", "Sr. KG"].includes(selectedStandard) ||
        (classNumber >= 1 && classNumber <= 3)
    ) {
        divisions = [
            "Star", "Sun", "Moon", "Venus",
            "Ruby (CIE)", "Emerald (CIE)"
        ];
    }

    // Grade 4
    else if (classNumber === 4) {
        divisions = ["Star", "Sun", "Moon", "Venus"];
    }

    // Grade 5
    else if (classNumber === 5) {
        divisions = [
            "Star", "Sun", "Moon", "Venus",
            "Ruby (CIE)", "Emerald (CIE)"
        ];
    }

    // Grades 6 to 10
    else if (classNumber >= 6 && classNumber <= 10) {
        divisions = ["A", "B", "C", "D", "E", "CIE"];
    }

    // Grades 11 and 12
    else if (classNumber === 11 || classNumber === 12) {
        divisions = [
            "Commerce A", "Commerce B",
            "Humanities", "Science", "CIE"
        ];
    }

    divisions.forEach(function (item) {
        const option = document.createElement("option");
        option.value = item;
        option.textContent = item;
        divisionSelect.appendChild(option);
    });
});

// ------------------------------------
// 3. QUICK FUN PULSE
// ------------------------------------

const pulseState = {
    mood: "",
    highlights: [],
    oneWord: ""
};

document.querySelectorAll("[data-group]").forEach(groupEl => {
    const groupName = groupEl.dataset.group;
    const mode = groupEl.dataset.mode;

    groupEl.addEventListener("click", function (event) {
        const button = event.target.closest("button");
        if (!button) return;

        const value = button.dataset.value;

        if (mode === "single") {
            // Remove selection from other buttons in the same question
            document.querySelectorAll(`[data-group="${groupName}"] button`)
                .forEach(btn => btn.classList.remove("selected"));

            button.classList.add("selected");
            pulseState[groupName] = value;
        }

        if (mode === "multi") {
            button.classList.toggle("selected");

            if (button.classList.contains("selected")) {
                if (!pulseState[groupName].includes(value)) {
                    pulseState[groupName].push(value);
                }
            } else {
                pulseState[groupName] =
                    pulseState[groupName].filter(item => item !== value);
            }
        }

        clearError(groupName);
    });
});

// ------------------------------------
// 4. STAR RATING SYSTEM
// ------------------------------------

const ratingLabels = {
    1: "1 Star - Not Good",
    2: "2 Stars - Needs Improvement",
    3: "3 Stars - Average",
    4: "4 Stars - Good",
    5: "5 Stars - Excellent"
};

const starRatings = {
    performance: 0,
    soundLighting: 0,
    sitting: 0,
    decoration: 0
};

function renderStars(container, count, className) {
    const stars = container.querySelectorAll("span");

    stars.forEach(star => {
        const value = Number(star.dataset.value);

        if (className === "active") {
            star.classList.toggle("active", value <= count);
            star.textContent = value <= count ? "★" : "☆";
        } else {
            star.classList.toggle("hover", value <= count);
        }
    });
}

function selectRating(star) {
    const row = star.closest(".rating-row");
    const category = row.dataset.category;
    const container = row.querySelector(".stars");
    const value = Number(star.dataset.value);

    starRatings[category] = value;
    container.dataset.rating = value;

    renderStars(container, value, "active");
    row.querySelector(".rating-text").textContent = ratingLabels[value];

    clearError("ratings");
}

document.querySelectorAll(".rating-row").forEach(row => {
    const container = row.querySelector(".stars");
    const stars = container.querySelectorAll("span");

    stars.forEach(star => {
        star.addEventListener("mouseenter", () => {
            renderStars(container, Number(star.dataset.value), "hover");
        });

        star.addEventListener("mouseleave", () => {
            renderStars(container, 0, "hover");
        });

        star.addEventListener("click", () => {
            selectRating(star);
        });

        star.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                selectRating(star);
            }
        });
    });
});

// ------------------------------------
// 5. ERROR MESSAGE HELPERS
// ------------------------------------

function showError(id, message) {
    const errorElement = document.getElementById(id + "Error");

    if (errorElement) {
        errorElement.textContent = message;
    }
}

function clearError(id) {
    const errorElement = document.getElementById(id + "Error");

    if (errorElement) {
        errorElement.textContent = "";
    }
}

function clearAllErrors() {
    ["mood", "highlights", "oneWord", "ratings"].forEach(clearError);
}

// ------------------------------------
// 6. VALIDATION
// ------------------------------------

function validateForm() {
    clearAllErrors();

    // Check normal HTML fields
    if (!form.checkValidity()) {
        form.reportValidity();
        return false;
    }

    // Check mood selection
    if (!pulseState.mood) {
        showError("mood", "Please select how the Annual Function made you feel.");
        document.querySelector('[data-group="mood"]').scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
        return false;
    }

    // Check at least one highlight
    if (pulseState.highlights.length === 0) {
        showError("highlights", "Please select at least one favourite moment.");
        document.querySelector('[data-group="highlights"]').scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
        return false;
    }

    // Check one-word selection
    if (!pulseState.oneWord) {
        showError("oneWord", "Please choose one word to describe the Annual Function.");
        document.querySelector(".one-word-columns").scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
        return false;
    }

    // Check all four ratings
    const allRatingsSelected = Object.values(starRatings)
        .every(rating => rating > 0);

    if (!allRatingsSelected) {
        showError("ratings", "Please rate all four categories before submitting.");
        document.querySelector(".ratings-list").scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
        return false;
    }

    return true;
}

// ------------------------------------
// 7. PERSONALIZED THANK YOU SUMMARY
// ------------------------------------

function updateThankYouSummary(parentName) {
    // Display parent's name
    document.getElementById("summaryParent").textContent = parentName;

    // Calculate average of all four ratings
    const allRatings = Object.values(starRatings);

    const averageRating = (
        allRatings.reduce((total, rating) => total + rating, 0) /
        allRatings.length
    ).toFixed(1);

    document.getElementById("summaryRating").textContent =
        `${averageRating} / 5`;

    // Display individual ratings
    document.getElementById("summaryPerformance").textContent =
        `${starRatings.performance}/5 ⭐`;

    document.getElementById("summarySound").textContent =
        `${starRatings.soundLighting}/5 ⭐`;

    document.getElementById("summarySitting").textContent =
        `${starRatings.sitting}/5 ⭐`;

    document.getElementById("summaryDecoration").textContent =
        `${starRatings.decoration}/5 ⭐`;
}

// ------------------------------------
// 8. FORM SUBMISSION
// ------------------------------------

form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!validateForm()) {
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    const feedbackData = {
        parentName: document.getElementById("parentName").value.trim(),
        studentName: document.getElementById("studentName").value.trim(),
        standard: standardSelect.value,
        division: divisionSelect.value,
        mood: pulseState.mood,
        highlights: [...pulseState.highlights],
        oneWord: pulseState.oneWord,
        ratings: { ...starRatings },
        liked: document.getElementById("liked").value.trim(),
        improvement: document.getElementById("improvement").value.trim()
    };

    // Update the personalised thank-you screen
    updateThankYouSummary(feedbackData.parentName);

    // Current local testing mode: displays submitted data in the browser console.
    // This does not save feedback to a central database.
    console.log("Feedback submitted:", feedbackData);

    submitBtn.textContent = "Submitted!";
    thankYouModal.classList.remove("hidden");

    // Prevent another submission from this displayed form.
    submitBtn.disabled = true;
});

// ------------------------------------
// 9. RESET FORM
// ------------------------------------

form.addEventListener("reset", function () {
    setTimeout(() => {
        pulseState.mood = "";
        pulseState.highlights = [];
        pulseState.oneWord = "";

        Object.keys(starRatings).forEach(key => {
            starRatings[key] = 0;
        });

        document.querySelectorAll(".selected").forEach(element => {
            element.classList.remove("selected");
        });

        document.querySelectorAll(".rating-row").forEach(row => {
            const container = row.querySelector(".stars");

            container.dataset.rating = 0;

            row.querySelector(".rating-text").textContent =
                "Tap a star to rate";

            container.querySelectorAll("span").forEach(star => {
                star.classList.remove("active", "hover");
                star.textContent = "☆";
            });
        });

        divisionSelect.innerHTML =
            '<option value="" disabled selected>Select Division</option>';

        clearAllErrors();

        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Feedback";

        thankYouModal.classList.add("hidden");
    }, 0);
});
