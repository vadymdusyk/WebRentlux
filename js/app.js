const availabilityForm = document.querySelector("#availability-search");

if (availabilityForm) {
    const availability = window.rentluxAvailability;
    const cityInput = availabilityForm.querySelector("#pickup-city");
    const pickupInput = availabilityForm.querySelector("#pickup-date");
    const returnInput = availabilityForm.querySelector("#return-date");
    const resultsSection = document.querySelector("#availability-results");
    const resultsGrid = document.querySelector("#availability-results-grid");
    const status = document.querySelector("#availability-status");
    const emptyState = document.querySelector("#availability-empty");
    const sourceVehicles = Array.from(document.querySelectorAll("#vehicles [data-availability-id]"));
    const vehicles = sourceVehicles.map((vehicle) => {
        const resultVehicle = vehicle.cloneNode(true);

        resultVehicle.removeAttribute("id");
        resultsGrid.append(resultVehicle);

        return resultVehicle;
    });
    let hasSearched = false;

    const updateReturnMinimum = () => {
        const minimumReturn = availability.addDaysToInput(pickupInput.value, 1);

        if (!minimumReturn) {
            return;
        }

        returnInput.min = minimumReturn;

        if (!returnInput.value || returnInput.value < minimumReturn) {
            returnInput.value = minimumReturn;
        }
    };

    const updateAvailability = () => {
        const city = cityInput.value;
        const pickupDate = pickupInput.value;
        const returnDate = returnInput.value;
        let availableCount = 0;

        vehicles.forEach((vehicle) => {
            const isAvailable = availability.isAvailable(
                vehicle.dataset.availabilityId,
                city,
                pickupDate,
                returnDate,
            );

            vehicle.hidden = !isAvailable;

            if (isAvailable) {
                availableCount += 1;
            }
        });

        emptyState.hidden = availableCount !== 0;
        status.textContent =
            availableCount === 0
                ? `У місті ${city} немає вільних авто на вибраний період.`
                : `Доступно автомобілів: ${availableCount}. ${city}, ${availability.formatDate(pickupDate)} — ${availability.formatDate(returnDate)}.`;
    };

    const showResults = () => {
        resultsSection.hidden = false;
        resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const bookingUrl = (carId) => {
        const params = new URLSearchParams({
            car: carId,
            city: cityInput.value,
            pickup: pickupInput.value,
            return: returnInput.value,
        });

        return `booking.html?${params.toString()}`;
    };

    const updateBookingLinks = () => {
        document.querySelectorAll("[data-book-car]").forEach((link) => {
            if (!(link instanceof HTMLAnchorElement)) {
                return;
            }

            const carId = link.closest("[data-availability-id]")?.dataset.availabilityId;

            if (carId) {
                link.href = bookingUrl(carId);
            }
        });
    };

    pickupInput.min = availability.minPickupDate;
    pickupInput.value = availability.defaultPickupDate;
    updateReturnMinimum();
    returnInput.value = availability.defaultReturnDate;
    updateBookingLinks();

    pickupInput.addEventListener("change", () => {
        updateReturnMinimum();
        updateBookingLinks();

        if (hasSearched) {
            updateAvailability();
        }
    });

    returnInput.addEventListener("change", () => {
        updateBookingLinks();

        if (hasSearched) {
            updateAvailability();
        }
    });

    cityInput.addEventListener("change", () => {
        updateBookingLinks();

        if (hasSearched) {
            updateAvailability();
        }
    });

    availabilityForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (availabilityForm.reportValidity()) {
            hasSearched = true;
            updateAvailability();
            showResults();
        }
    });

    document.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) {
            return;
        }

        const bookingLink = event.target.closest("[data-book-car]");
        const carCard = bookingLink?.closest("[data-availability-id]");

        if (!bookingLink || !carCard) {
            return;
        }

        event.preventDefault();

        if (!availabilityForm.reportValidity()) {
            availabilityForm.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }

        const carId = carCard.dataset.availabilityId;
        const city = cityInput.value;
        const pickupDate = pickupInput.value;
        const returnDate = returnInput.value;

        if (!availability.isAvailable(carId, city, pickupDate, returnDate)) {
            hasSearched = true;
            updateAvailability();
            status.textContent = `${availability.cars[carId].name} зараз недоступний у місті ${city} на вибрані дати. Оберіть інше авто або змініть дати.`;
            showResults();
            return;
        }

        window.location.href = bookingUrl(carId);
    });
}

const testimonialsSlider = document.querySelector(".rentlux-testimonials-swiper");

if (testimonialsSlider) {
    if (typeof window.Swiper !== "function") {
        console.error("Swiper v11 failed to load; the testimonials slider was not initialized.");
    } else {
        const testimonialsWrapper = testimonialsSlider.querySelector(".swiper-wrapper");
        const originalSlides = Array.from(testimonialsWrapper.children);
        const autoplayToggle = document.querySelector("#rentlux-testimonials-autoplay");
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

        // Reuse the reviews as loop buffers so the three-card desktop view can loop.
        originalSlides.forEach((slide) => {
            const loopCopy = slide.cloneNode(true);

            testimonialsWrapper.append(loopCopy);
        });

        const testimonialsSwiper = new window.Swiper(testimonialsSlider, {
            slidesPerView: 1,
            slidesPerGroup: 2,
            spaceBetween: 20,
            speed: reducedMotion.matches ? 0 : 300,
            loop: true,
            watchSlidesProgress: true,
            autoplay: {
                enabled: !reducedMotion.matches,
                delay: 3500,
                pauseOnMouseEnter: true,
                disableOnInteraction: false,
            },
            navigation: {
                prevEl: ".rentlux-testimonials-prev",
                nextEl: ".rentlux-testimonials-next",
            },
            pagination: {
                el: ".rentlux-testimonials-pagination",
                clickable: true,
            },
            breakpoints: {
                768: {
                    slidesPerView: 2,
                },
                1024: {
                    slidesPerView: 3,
                },
            },
            a11y: {
                containerRoleDescriptionMessage: "карусель",
                nextSlideMessage: "Наступний відгук",
                paginationBulletMessage: "Перейти до відгуку {{index}}",
                prevSlideMessage: "Попередній відгук",
            },
        });
        const updateAutoplayToggle = () => {
            const isRunning = testimonialsSwiper.autoplay.running;
            const label = autoplayToggle?.querySelector("span");

            if (autoplayToggle && label) {
                autoplayToggle.setAttribute("aria-pressed", String(isRunning));
                label.textContent = isRunning
                    ? "Зупинити автоперегляд"
                    : "Увімкнути автоперегляд";
            }
        };
        autoplayToggle?.addEventListener("click", () => {
            if (testimonialsSwiper.autoplay.running) {
                testimonialsSwiper.autoplay.stop();
            } else {
                testimonialsSwiper.autoplay.start();
            }

            updateAutoplayToggle();
        });
        reducedMotion.addEventListener("change", (event) => {
            if (event.matches && testimonialsSwiper.autoplay.running) {
                testimonialsSwiper.autoplay.stop();
                updateAutoplayToggle();
            }
        });
        updateAutoplayToggle();
        const updateSlideVisibility = () => {
            window.requestAnimationFrame(() => {
                testimonialsSlider.querySelectorAll(".swiper-slide").forEach((slide) => {
                    slide.setAttribute(
                        "aria-hidden",
                        String(!slide.classList.contains("swiper-slide-visible")),
                    );
                });
            });
        };

        testimonialsSwiper.on("slideChange", updateSlideVisibility);
        testimonialsSwiper.on("resize", updateSlideVisibility);
        updateSlideVisibility();
    }
}

const vehicleGalleryItems = document.querySelectorAll('[data-fancybox="rentlux-gallery"]');

if (vehicleGalleryItems.length > 0) {
    if (typeof window.Fancybox?.bind !== "function") {
        console.error("Fancybox v5 failed to load; the vehicle gallery was not initialized.");
    } else {
        window.Fancybox.bind('[data-fancybox="rentlux-gallery"]', {
            Carousel: {
                transition: "fade",
            },
            Images: {
                Panzoom: {
                    maxScale: 3,
                },
            },
        });
    }
}

const typedText = document.querySelector("#typed-text");

if (typedText) {
    if (typeof window.Typed !== "function") {
        console.error("Typed.js failed to load; the Hero text animation was not initialized.");
    } else {
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let typedInstance = null;
        const updateTypedMotion = () => {
            if (reducedMotion.matches) {
                typedInstance?.destroy();
                typedInstance = null;
                typedText.textContent = "Автомобілі преміального класу";
                return;
            }

            if (!typedInstance) {
                typedInstance = new window.Typed(typedText, {
                    strings: [
                        "Автомобілі преміального класу",
                        "Свобода руху без компромісів",
                        "Ваш комфорт — наш пріоритет",
                    ],
                    typeSpeed: 45,
                    backSpeed: 24,
                    backDelay: 1800,
                    startDelay: 300,
                    loop: true,
                    showCursor: true,
                    cursorChar: "|",
                    smartBackspace: true,
                });
            }
        };

        updateTypedMotion();
        reducedMotion.addEventListener("change", updateTypedMotion);
    }
}
