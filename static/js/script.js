// ==========================================
// LRC SEAT AVAILABILITY SYSTEM
// COMPLETE MULTI-PAGE JAVASCRIPT
// ==========================================


// ==========================================
// 1. GET HTML ELEMENTS
// ==========================================


// Login elements

const loginForm = document.getElementById("login-form");
const loginSection = document.getElementById("login-section");
const welcomeSection = document.getElementById("welcome-section");
const welcomeName = document.getElementById("welcome-name");
const logoutButton = document.getElementById("logout-button");


// Homepage elements

const homePage = document.getElementById("home-page");


// Seating elements

const seatLayout = document.getElementById("seat-layout");
const timeSlotSelect = document.getElementById("time-slot");


// ==========================================
// 2. STORE STUDENT, FLOOR, SEAT AND BOOKINGS
// ==========================================


// Restore student information

let currentStudent = {
    name: sessionStorage.getItem("studentName") || "",
    enrollmentID: sessionStorage.getItem("enrollmentID") || ""
};


// Restore selected floor and seat

let selectedFloor =
    sessionStorage.getItem("selectedFloor") || "";

let selectedSeat =
    sessionStorage.getItem("selectedSeat") || "";


// Restore bookings from session storage

let bookings = [];

try {
    bookings = JSON.parse(
        sessionStorage.getItem("bookings") || "[]"
    );
} catch (error) {
    bookings = [];
}


// Save bookings

function saveBookings() {

    sessionStorage.setItem(
        "bookings",
        JSON.stringify(bookings)
    );

}


// ==========================================
// 3. FLOOR 1 SEATING INVENTORY
// ==========================================

const floor1Layout = [

    {
        zone: "Entry - Left Side",
        tables: 5,
        capacity: 2,
        type: "Two-Person Tables"
    },

    {
        zone: "Entry - Right Side",
        tables: 5,
        capacity: 2,
        type: "Two-Person Tables"
    },

    {
        zone: "Entry - Centre",
        tables: 2,
        capacity: 4,
        type: "Large Tables"
    },

    {
        zone: "Entry - Personal Desks",
        tables: 4,
        capacity: 1,
        type: "Personal Desks"
    },

    {
        zone: "Right Side - Study Tables",
        tables: 8,
        capacity: 2,
        type: "Two-Person Tables"
    },

    {
        zone: "Near GD Rooms - Personal Desks",
        tables: 4,
        capacity: 1,
        type: "Personal Desks"
    },

    {
        zone: "Centre - Personal Desks",
        tables: 2,
        capacity: 1,
        type: "Personal Desks"
    }

];


// ==========================================
// 4. GENERATE HOURLY TIME SLOTS
// 06:00 TO 21:00
// ==========================================

if (timeSlotSelect) {

    timeSlotSelect.innerHTML =
        '<option value="">Select Time Slot</option>';

    const startHour = 6;
    const endHour = 21;

    for (let hour = startHour; hour < endHour; hour++) {

        const startTime =
            String(hour).padStart(2, "0") + ":00";

        const endTime =
            String(hour + 1).padStart(2, "0") + ":00";

        const slot = `${startTime} - ${endTime}`;

        const option = document.createElement("option");

        option.value = slot;
        option.textContent = slot;

        timeSlotSelect.appendChild(option);

    }

}


// ==========================================
// 5. STUDENT LOGIN
// ==========================================

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const studentName =
            document.getElementById("student-name").value.trim();

        const enrollmentID =
            document.getElementById("enrollment-id").value.trim();


        if (studentName === "" || enrollmentID === "") {

            alert("Please enter all your details.");
            return;

        }


        // Store student information

        sessionStorage.setItem("studentName", studentName);

        sessionStorage.setItem("enrollmentID", enrollmentID);


        // Open homepage

        window.location.href = "/";

    });

}


// ==========================================
// 6. DISPLAY LOGIN OR HOMEPAGE
// ==========================================

if (loginSection && welcomeSection && homePage) {

    if (currentStudent.name && currentStudent.enrollmentID) {

        loginSection.style.display = "none";

        welcomeSection.style.display = "block";

        homePage.style.display = "block";

        if (welcomeName) {
            welcomeName.textContent = currentStudent.name;
        }

    } else {

        loginSection.style.display = "block";

        welcomeSection.style.display = "none";

        homePage.style.display = "none";

    }

}


// ==========================================
// 7. STUDENT LOGOUT
// ==========================================

if (logoutButton) {

    logoutButton.addEventListener("click", function() {

        sessionStorage.removeItem("studentName");

        sessionStorage.removeItem("enrollmentID");

        sessionStorage.removeItem("selectedFloor");

        sessionStorage.removeItem("selectedSeat");


        // Keep previous bookings stored

        alert("You have been logged out.");

        window.location.href = "/";

    });

}


// ==========================================
// 8. HOMEPAGE NAVIGATION
// ==========================================


// Select Floor

const selectFloorButton =
    document.getElementById("select-floor");

if (selectFloorButton) {

    selectFloorButton.addEventListener("click", function() {

        window.location.href = "/floors";

    });

}


// View Available Seats

const viewSeatsButton =
    document.getElementById("view-seats");

if (viewSeatsButton) {

    viewSeatsButton.addEventListener("click", function() {

        window.location.href = "/floors";

    });

}


// Confirm Booking

const confirmBookingButton =
    document.getElementById("confirm-booking");

if (confirmBookingButton) {

    confirmBookingButton.addEventListener("click", function() {

        window.location.href = "/floors";

    });

}


// My Bookings

const myBookingsButton =
    document.getElementById("my-bookings");

if (myBookingsButton) {

    myBookingsButton.addEventListener("click", function() {

        window.location.href = "/my-bookings";

    });

}


// ==========================================
// 9. SELECT A FLOOR
// ==========================================

const floorButtons =
    document.querySelectorAll(".floor-option");


floorButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        selectedFloor = this.dataset.floor;


        // Save selected floor

        sessionStorage.setItem("selectedFloor", selectedFloor);


        // Remove previous active selection

        floorButtons.forEach(function(floor) {

            floor.classList.remove("active-floor");

        });


        // Highlight selected floor

        this.classList.add("active-floor");


        // Display selected floor

        const selectedFloorText =
            document.getElementById("selected-floor");

        if (selectedFloorText) {

            selectedFloorText.textContent =
                "Selected: " + selectedFloor;

        }


        // Reset selected seat

        selectedSeat = "";

        sessionStorage.removeItem("selectedSeat");

    });

});


// Restore previously selected floor

if (selectedFloor) {

    floorButtons.forEach(function(button) {

        if (button.dataset.floor === selectedFloor) {

            button.classList.add("active-floor");

        }

    });

    const selectedFloorText =
        document.getElementById("selected-floor");

    if (selectedFloorText) {

        selectedFloorText.textContent =
            "Selected: " + selectedFloor;

    }

}


// ==========================================
// 10. GENERATE FLOOR 1 SEATING LAYOUT
// ==========================================

function renderSeatLayout() {

    if (!seatLayout) {
        return;
    }

    seatLayout.innerHTML = "";


    floor1Layout.forEach(function(zone, zoneIndex) {

        // Create seating zone

        const zoneSection =
            document.createElement("div");

        zoneSection.className = "seating-zone";


        // Zone heading

        const heading =
            document.createElement("h3");

        heading.textContent = zone.zone;

        zoneSection.appendChild(heading);


        // Container for tables

        const tableContainer =
            document.createElement("div");

        tableContainer.className = "table-container";


        // Generate tables

        for (let table = 1; table <= zone.tables; table++) {

            const tableCard =
                document.createElement("div");

            tableCard.className = "table-card";


            // Table heading

            const tableHeading =
                document.createElement("h4");

            tableHeading.textContent =
                zone.type + " " + table;

            tableCard.appendChild(tableHeading);


            // Generate seats

            for (let seat = 1; seat <= zone.capacity; seat++) {

                const seatButton =
                    document.createElement("button");

                const seatID =
                    `F1-Z${zoneIndex + 1}-T${table}-S${seat}`;

                seatButton.type = "button";

                seatButton.className = "available-seat";

                seatButton.textContent = "Seat " + seat;

                seatButton.dataset.seat = seatID;


                tableCard.appendChild(seatButton);

            }


            tableContainer.appendChild(tableCard);

        }


        zoneSection.appendChild(tableContainer);

        seatLayout.appendChild(zoneSection);

    });


    // Restore selected seat

    if (selectedSeat) {

        const savedSeat = seatLayout.querySelector(
            `[data-seat="${selectedSeat}"]`
        );

        if (savedSeat) {

            savedSeat.classList.add("selected-seat");

        }

    }

}


// ==========================================
// 11. CONTINUE TO SEAT SELECTION
// ==========================================

const continueToSeats =
    document.getElementById("continue-to-seats");

if (continueToSeats) {

    continueToSeats.addEventListener("click", function() {

        if (selectedFloor === "") {

            alert("Please select a floor first.");

            return;

        }


        // Floor 1 currently has the seating inventory

        if (selectedFloor === "Floor 1") {

            window.location.href = "/seats";

        }

        else {

            alert(
                "Floor 2 seating layout has not been added yet."
            );

        }

    });

}


// ==========================================
// 12. DISPLAY SEATS ON SEAT PAGE
// ==========================================

if (seatLayout) {

    if (selectedFloor === "Floor 1") {

        renderSeatLayout();

    } else {

        alert("Please select a floor first.");

        window.location.href = "/floors";

    }


    const floorDisplay =
        document.getElementById("floor-display");

    if (floorDisplay) {

        floorDisplay.textContent = selectedFloor;

    }


    const selectedSeatText =
        document.getElementById("selected-seat");

    if (selectedSeatText) {

        selectedSeatText.textContent =
            selectedSeat
                ? "Selected Seat: " + selectedSeat
                : "No seat selected";

    }

}


// ==========================================
// 13. SELECT A SEAT
// ==========================================

if (seatLayout) {

    seatLayout.addEventListener("click", function(event) {

        const clickedSeat =
            event.target.closest(".available-seat");


        // Check whether an available seat was clicked

        if (!clickedSeat || !seatLayout.contains(clickedSeat)) {

            return;

        }


        // Remove previous seat selection

        document.querySelectorAll(".available-seat").forEach(
            function(seat) {

                seat.classList.remove("selected-seat");

            }
        );


        // Highlight clicked seat

        clickedSeat.classList.add("selected-seat");


        // Store selected seat ID

        selectedSeat = clickedSeat.dataset.seat;

        sessionStorage.setItem("selectedSeat", selectedSeat);


        // Display selected seat

        const selectedSeatText =
            document.getElementById("selected-seat");

        if (selectedSeatText) {

            selectedSeatText.textContent =
                "Selected Seat: " + selectedSeat;

        }

    });

}


// ==========================================
// 14. CONTINUE TO BOOKING
// ==========================================

const continueToBooking =
    document.getElementById("continue-to-booking");

if (continueToBooking) {

    continueToBooking.addEventListener("click", function() {

        if (selectedSeat === "") {

            alert("Please select a seat first.");

            return;

        }

        window.location.href = "/confirmation";

    });

}


// ==========================================
// 15. DISPLAY BOOKING DETAILS
// ==========================================

const bookingFloor =
    document.getElementById("booking-floor");

const bookingSeat =
    document.getElementById("booking-seat");


if (bookingFloor) {

    bookingFloor.textContent =
        "Floor: " + selectedFloor;

}


if (bookingSeat) {

    bookingSeat.textContent =
        "Seat: " + selectedSeat;

}


// ==========================================
// 16. BACK TO SEATS
// ==========================================

const backToSeats =
    document.getElementById("back-to-seats");

if (backToSeats) {

    backToSeats.addEventListener("click", function() {

        window.location.href = "/seats";

    });

}


// ==========================================
// 17. CONFIRM BOOKING
// ==========================================

const bookSeatButton =
    document.getElementById("book-seat");

if (bookSeatButton) {

    bookSeatButton.addEventListener("click", function() {

        // Get selected date and time

        const date =
            document.getElementById("booking-date").value;

        const time =
            timeSlotSelect ? timeSlotSelect.value : "";


        const bookingMessage =
            document.getElementById("booking-message");


        // Validate student

        if (!currentStudent.name || !currentStudent.enrollmentID) {

            alert("Please log in before booking.");

            window.location.href = "/";

            return;

        }


        // Validate floor and seat

        if (!selectedFloor || !selectedSeat) {

            alert("Please select a floor and seat first.");

            return;

        }


        // Validate date and time

        if (date === "" || time === "") {

            alert("Please select a date and time slot.");

            return;

        }


        // Prevent past dates

        const today = new Date();

        today.setHours(0, 0, 0, 0);

        const selectedDate = new Date(date + "T00:00:00");

        if (selectedDate < today) {

            alert("You cannot book a seat for a past date.");

            return;

        }


        // Check whether seat is already booked

        const alreadyBooked = bookings.some(
            function(booking) {

                return (
                    booking.floor === selectedFloor &&
                    booking.seat === selectedSeat &&
                    booking.date === date &&
                    booking.time === time
                );

            }
        );


        if (alreadyBooked) {

            alert(
                "This seat is already booked for this date and time."
            );

            return;

        }


        // Create booking object

        const newBooking = {

            student: currentStudent.name,

            enrollmentID: currentStudent.enrollmentID,

            floor: selectedFloor,

            seat: selectedSeat,

            date: date,

            time: time

        };


        // Store booking

        bookings.push(newBooking);

        saveBookings();


        // Display confirmation message

        if (bookingMessage) {

            bookingMessage.textContent =
                "Your booking has been confirmed!";

        }


        alert(
            "Booking Confirmed!\n\n" +
            "Student: " + currentStudent.name + "\n" +
            "Floor: " + selectedFloor + "\n" +
            "Seat: " + selectedSeat + "\n" +
            "Date: " + date + "\n" +
            "Time: " + time
        );


        // Refresh booking history if available

        displayBookings();

    });

}


// ==========================================
// 18. DISPLAY MY BOOKINGS
// ==========================================

function displayBookings() {

    const bookingList =
        document.getElementById("my-bookings-list");


    if (!bookingList) {
        return;
    }


    // Clear previous list

    bookingList.innerHTML = "";


    // Get current student's bookings

    const studentBookings = bookings.filter(
        function(booking) {

            return (
                booking.enrollmentID ===
                currentStudent.enrollmentID
            );

        }
    );


    // Check whether bookings exist

    if (studentBookings.length === 0) {

        const emptyMessage =
            document.createElement("li");

        emptyMessage.textContent =
            "You have no bookings yet.";

        bookingList.appendChild(emptyMessage);

        return;

    }


    // Display every booking

    studentBookings.forEach(function(booking, index) {

        const listItem =
            document.createElement("li");

        listItem.textContent =
            "Booking " + (index + 1) +
            " | " + booking.floor +
            " | " + booking.seat +
            " | " + booking.date +
            " | " + booking.time;

        bookingList.appendChild(listItem);

    });

}


// ==========================================
// 19. LOAD BOOKING HISTORY
// ==========================================

if (document.getElementById("my-bookings-list")) {

    displayBookings();

}


// ==========================================
// 20. BACK BUTTONS
// ==========================================


// Floor Selection → Home

const backHome = document.getElementById("back-home");

if (backHome) {

    backHome.addEventListener("click", function() {

        window.location.href = "/";

    });

}


// Seat Selection → Home

const backHomeFromSeats =
    document.getElementById("back-home-from-seats");

if (backHomeFromSeats) {

    backHomeFromSeats.addEventListener("click", function() {

        window.location.href = "/";

    });

}


// Booking → Home

const backHomeFromBooking =
    document.getElementById("back-home-from-booking");

if (backHomeFromBooking) {

    backHomeFromBooking.addEventListener("click", function() {

        window.location.href = "/";

    });

}


// My Bookings → Home

const backFromBookings =
    document.getElementById("back-from-bookings");

if (backFromBookings) {

    backFromBookings.addEventListener("click", function() {

        window.location.href = "/";

    });

}


// Seat Selection → Floor Selection

const backToFloor =
    document.getElementById("back-to-floor");

if (backToFloor) {

    backToFloor.addEventListener("click", function() {

        window.location.href = "/floors";

    });

}


// ==========================================
// 20. BACK BUTTON NAVIGATION
// ==========================================

// Back to Home buttons
const backHomeButtons = [
    document.getElementById("back-home"),
    document.getElementById("back-home-from-seats"),
    document.getElementById("back-home-from-booking"),
    document.getElementById("back-from-bookings")
];

backHomeButtons.forEach(function(button) {
    if (button) {
        button.addEventListener("click", function() {
            window.location.href = "/";
        });
    }
});

// Back to Floor button
const backToFloorButton =
    document.getElementById("back-to-floor");

if (backToFloorButton) {
    backToFloorButton.addEventListener("click", function() {
        window.location.href = "/floors";
    });
}
