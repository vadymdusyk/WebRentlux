(() => {
  const widget = document.querySelector("#rent-calculator");

  if (!widget) {
    return;
  }

  const form = widget.querySelector("#rentlux-calculator-form");
  const carSelect = widget.querySelector("#rentlux-calculator-car");
  const daysInput = widget.querySelector("#rentlux-calculator-days");
  const rentalTypeSelect = widget.querySelector("#rentlux-calculator-type");
  const resetButton = widget.querySelector("#rentlux-calculator-reset");
  const message = widget.querySelector("#rentlux-calculator-message");
  const totalOutput = widget.querySelector("#rentlux-calculator-total");
  const typeHelp = widget.querySelector("#rentlux-calculator-type-help");
  const extraInputs = Array.from(
    widget.querySelectorAll("[data-calculator-extra]"),
  );
  const resultElements = {
    car: widget.querySelector("#rentlux-calculator-result-car"),
    rate: widget.querySelector("#rentlux-calculator-result-rate"),
    days: widget.querySelector("#rentlux-calculator-result-days"),
    base: widget.querySelector("#rentlux-calculator-result-base"),
    extras: widget.querySelector("#rentlux-calculator-result-extras"),
    discount: widget.querySelector("#rentlux-calculator-result-discount"),
  };
  const errorElements = [
    widget.querySelector("#rentlux-calculator-car-error"),
    widget.querySelector("#rentlux-calculator-days-error"),
    widget.querySelector("#rentlux-calculator-type-error"),
  ];
  const requiredElements = [
    form,
    carSelect,
    daysInput,
    rentalTypeSelect,
    resetButton,
    message,
    totalOutput,
    typeHelp,
    ...errorElements,
    ...Object.values(resultElements),
  ];

  if (
    requiredElements.some((element) => !element) ||
    extraInputs.length === 0
  ) {
    console.error(
      "Rental calculator is missing required markup; initialization was skipped.",
    );
    return;
  }

  const availability = window.rentluxAvailability;
  const cars = availability?.cars;

  if (!cars || typeof cars !== "object") {
    console.error("Rental calculator requires the RENTLUX availability data.");
    message.textContent =
      "Не вдалося завантажити дані автомобілів. Оновіть сторінку або спробуйте пізніше.";
    totalOutput.textContent = "—";
    form.querySelectorAll("input, select, button").forEach((control) => {
      control.disabled = true;
    });
    return;
  }

  const limits = Object.freeze({
    minDays: 1,
    maxDays: 365,
    maxDailyRate: 100_000,
  });
  const rentalTypes = Object.freeze({
    daily: Object.freeze({ minDays: 1, discountRate: 0 }),
    "long-term": Object.freeze({ minDays: 7, discountRate: 0.1 }),
  });
  const demoExtras = Object.freeze({
    "additional-driver": Object.freeze({
      label: "Додатковий водій",
      centsPerDay: 1500,
    }),
    "child-seat": Object.freeze({ label: "Дитяче крісло", centsPerDay: 1000 }),
    delivery: Object.freeze({ label: "Доставка автомобіля", centsOnce: 2500 }),
  });
  const currencyFormatter = new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
  const fieldErrors = [
    {
      field: carSelect,
      error: widget.querySelector("#rentlux-calculator-car-error"),
    },
    {
      field: daysInput,
      error: widget.querySelector("#rentlux-calculator-days-error"),
    },
    {
      field: rentalTypeSelect,
      error: widget.querySelector("#rentlux-calculator-type-error"),
    },
  ];
  const dailyRatePattern = /^\s*(\d+(?:\.\d{1,2})?)\s*\$\s*\/\s*день\s*$/i;

  const formatCents = (cents) => currencyFormatter.format(cents / 100);

  const parseDailyRate = (car) => {
    if (typeof car?.price !== "string") {
      return null;
    }

    const match = dailyRatePattern.exec(car.price);

    if (!match) {
      return null;
    }

    const rate = Number(match[1]);

    if (!Number.isFinite(rate) || rate <= 0 || rate > limits.maxDailyRate) {
      return null;
    }

    const cents = Math.round(rate * 100);
    return Number.isSafeInteger(cents) ? cents : null;
  };

  const setFieldError = (field, errorElement, errorText) => {
    errorElement.textContent = errorText;
    errorElement.hidden = errorText === "";

    if (errorText) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
  };

  const clearResults = () => {
    Object.values(resultElements).forEach((element) => {
      element.textContent = "—";
    });
    totalOutput.textContent = "—";
  };

  const validateDays = () => {
    const rawValue = daysInput.value.trim();

    if (!rawValue) {
      return "Вкажіть кількість днів оренди.";
    }

    if (!/^-?\d+$/.test(rawValue)) {
      return "Введіть цілу кількість днів без дробів.";
    }

    const days = Number(rawValue);

    if (!Number.isSafeInteger(days)) {
      return "Введіть коректне ціле число днів.";
    }

    if (days < limits.minDays) {
      return "Мінімальна тривалість оренди — 1 день.";
    }

    if (days > limits.maxDays) {
      return `Максимальна тривалість оренди — ${limits.maxDays} днів.`;
    }

    return "";
  };

  const validate = () => {
    const selectedCar = Object.hasOwn(cars, carSelect.value)
      ? cars[carSelect.value]
      : null;
    const selectedType = rentalTypes[rentalTypeSelect.value];
    const dayError = validateDays();
    let carError = "";
    let rentalTypeError = "";

    if (!carSelect.value) {
      carError = "Оберіть автомобіль.";
    } else if (!selectedCar) {
      carError = "Обраний автомобіль недоступний у каталозі.";
    } else if (parseDailyRate(selectedCar) === null) {
      carError = "Для цього автомобіля не вдалося прочитати денний тариф.";
    }

    setFieldError(fieldErrors[0].field, fieldErrors[0].error, carError);
    setFieldError(fieldErrors[1].field, fieldErrors[1].error, dayError);

    if (!selectedType) {
      rentalTypeError = "Оберіть тип оренди.";
    } else if (!dayError && Number(daysInput.value) < selectedType.minDays) {
      rentalTypeError = `Для довгострокового типу потрібно щонайменше ${selectedType.minDays} днів.`;
    }

    setFieldError(fieldErrors[2].field, fieldErrors[2].error, rentalTypeError);

    return {
      isValid: !carError && !dayError && !rentalTypeError,
      selectedCar,
      selectedType,
      days: dayError ? null : Number(daysInput.value),
    };
  };

  const updateTypeHelp = () => {
    const longTerm = rentalTypeSelect.value === "long-term";

    typeHelp.textContent = longTerm
      ? `Від ${rentalTypes["long-term"].minDays} днів; демонстраційна знижка ${rentalTypes["long-term"].discountRate * 100}%.`
      : "Денна ставка авто без демонстраційної знижки.";
  };

  const updateCalculation = () => {
    updateTypeHelp();

    const validation = validate();

    if (!validation.isValid) {
      clearResults();
      const firstError = fieldErrors.find(({ error }) => !error.hidden)?.error;
      message.textContent =
        firstError?.textContent || "Перевірте введені дані.";
      return;
    }

    const { selectedCar, selectedType, days } = validation;
    const dailyRateCents = parseDailyRate(selectedCar);
    const baseCents = dailyRateCents * days;
    const discountCents = Math.round(baseCents * selectedType.discountRate);
    const selectedExtraInputs = extraInputs.filter((input) => input.checked);
    let extrasCents = 0;

    for (const input of selectedExtraInputs) {
      const extra = demoExtras[input.dataset.calculatorExtra];

      if (!extra) {
        console.error(
          `Unknown rental calculator extra: ${input.dataset.calculatorExtra}`,
        );
        clearResults();
        message.textContent =
          "Не вдалося розрахувати обрану додаткову послугу.";
        return;
      }

      extrasCents += (extra.centsPerDay ?? 0) * days + (extra.centsOnce ?? 0);
    }

    const totalCents = baseCents - discountCents + extrasCents;
    const amounts = [baseCents, discountCents, extrasCents, totalCents];

    if (amounts.some((amount) => !Number.isSafeInteger(amount) || amount < 0)) {
      clearResults();
      message.textContent =
        "Не вдалося виконати безпечний розрахунок. Перевірте значення.";
      return;
    }

    const carName =
      typeof selectedCar.name === "string"
        ? selectedCar.name
        : "Обраний автомобіль";

    resultElements.car.textContent = carName;
    resultElements.rate.textContent = `${formatCents(dailyRateCents)} / день`;
    resultElements.days.textContent = String(days);
    resultElements.base.textContent = formatCents(baseCents);
    resultElements.extras.textContent = formatCents(extrasCents);
    resultElements.discount.textContent =
      discountCents > 0 ? `− ${formatCents(discountCents)}` : formatCents(0);
    totalOutput.textContent = formatCents(totalCents);
    message.textContent =
      "Розрахунок оновлено. Додаткові тарифи та знижка є демонстраційними.";
  };

  const populateCars = () => {
    let placeholder = carSelect.querySelector('option[value=""]');

    if (!placeholder) {
      placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "Оберіть автомобіль";
    }

    carSelect.replaceChildren(placeholder);

    Object.entries(cars).forEach(([id, car]) => {
      if (typeof car?.name !== "string" || parseDailyRate(car) === null) {
        console.error(
          `Rental calculator skipped a car with invalid tariff data: ${id}`,
        );
        return;
      }

      const option = document.createElement("option");
      option.value = id;
      option.textContent = `${car.name} — ${car.price}`;
      carSelect.append(option);
    });

    if (carSelect.options.length > 1) {
      carSelect.selectedIndex = 1;
    }
  };

  Object.entries(demoExtras).forEach(([id, extra]) => {
    const priceElement = widget.querySelector(
      `[data-calculator-extra-price="${id}"]`,
    );

    if (!priceElement) {
      console.error(
        `Rental calculator is missing the price label for extra: ${id}`,
      );
      return;
    }

    const amount = extra.centsPerDay ?? extra.centsOnce;
    const suffix = extra.centsPerDay ? " / день" : " одноразово";
    priceElement.textContent = `${formatCents(amount)}${suffix}`;
  });

  populateCars();
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    updateCalculation();
  });
  form.addEventListener("input", updateCalculation);
  form.addEventListener("change", updateCalculation);
  form.addEventListener("click", (event) => {
    if (
      !(event.target instanceof Element) ||
      !event.target.closest("#rentlux-calculator-reset")
    ) {
      return;
    }

    form.reset();
    daysInput.value = String(limits.minDays);

    if (carSelect.options.length > 1) {
      carSelect.selectedIndex = 1;
    }

    updateCalculation();
    carSelect.focus();
  });

  updateCalculation();
})();
