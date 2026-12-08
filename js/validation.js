const feedbackForm = document.querySelector("#feedback-form");

if (feedbackForm) {
    const successDialog = document.querySelector("#feedback-success-dialog");
    const submitButton = feedbackForm.querySelector('button[type="submit"]');
    const closeDialogButton = successDialog.querySelector("#feedback-dialog-close");
    const nameField = feedbackForm.querySelector("#feedback-name");
    const emailField = feedbackForm.querySelector("#feedback-email");
    const phoneField = feedbackForm.querySelector("#feedback-phone");
    const messageField = feedbackForm.querySelector("#feedback-message");
    const agreementField = feedbackForm.querySelector("#feedback-privacy");

    const nameError = feedbackForm.querySelector("#feedback-name-error");
    const emailError = feedbackForm.querySelector("#feedback-email-error");
    const phoneError = feedbackForm.querySelector("#feedback-phone-error");
    const messageError = feedbackForm.querySelector("#feedback-message-error");
    const agreementError = feedbackForm.querySelector("#feedback-privacy-error");

    const emailPattern =
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    let validatedFields = new WeakSet();
    const fields = [
        { field: nameField, error: nameError, validate: validateName },
        { field: emailField, error: emailError, validate: validateEmail },
        { field: phoneField, error: phoneError, validate: validatePhone },
        { field: messageField, error: messageError, validate: validateMessage },
        { field: agreementField, error: agreementError, validate: validateAgreement },
    ];

    function showError(field, errorElement, message) {
        errorElement.textContent = message;
        errorElement.hidden = false;
        field.classList.add("is-invalid");
        field.classList.remove("is-valid");
        field.setAttribute("aria-invalid", "true");
        field.setAttribute("aria-describedby", errorElement.id);
    }

    function showSuccess(field, errorElement) {
        clearError(field, errorElement);
        field.classList.add("is-valid");
    }

    function clearError(field, errorElement) {
        errorElement.textContent = "";
        errorElement.hidden = true;
        field.classList.remove("is-invalid", "is-valid");
        field.setAttribute("aria-invalid", "false");
    }

    function validateName() {
        const value = nameField.value.trim();

        if (!value) {
            showError(nameField, nameError, "Введіть, будь ласка, ваше ім'я.");
            return false;
        }

        if ([...value].length < 2) {
            showError(nameField, nameError, "Ім'я має містити щонайменше 2 символи.");
            return false;
        }

        showSuccess(nameField, nameError);
        return true;
    }

    function validateEmail() {
        const value = emailField.value.trim();
        const [localPart = ""] = value.split("@");
        const hasInvalidLocalDots =
            localPart.startsWith(".") || localPart.endsWith(".") || localPart.includes("..");

        if (!value) {
            showError(emailField, emailError, "Введіть адресу email.");
            return false;
        }

        if (!emailPattern.test(value) || emailField.validity.typeMismatch || hasInvalidLocalDots) {
            showError(emailField, emailError, "Введіть коректну адресу email.");
            return false;
        }

        showSuccess(emailField, emailError);
        return true;
    }

    function validatePhone() {
        const value = phoneField.value;

        if (!value) {
            showError(phoneField, phoneError, "Введіть, будь ласка, номер телефону.");
            return false;
        }

        if (!/^\+380\d{9}$/.test(value)) {
            showError(phoneField, phoneError, "Формат номера: +380XXXXXXXXX (9 цифр після +380).");
            return false;
        }

        showSuccess(phoneField, phoneError);
        return true;
    }

    function validateMessage() {
        const value = messageField.value.trim();

        if (!value) {
            showError(messageField, messageError, "Введіть текст повідомлення.");
            return false;
        }

        if ([...value].length < 10) {
            showError(messageField, messageError, "Повідомлення має містити щонайменше 10 символів.");
            return false;
        }

        showSuccess(messageField, messageError);
        return true;
    }

    function validateAgreement() {
        if (!agreementField.checked) {
            showError(agreementField, agreementError, "Потрібна ваша згода на обробку даних.");
            return false;
        }

        showSuccess(agreementField, agreementError);
        return true;
    }

    fields.forEach(({ field, error }) => clearError(field, error));

    fields.forEach(({ field, validate }) => {
        field.addEventListener("blur", () => {
            validatedFields.add(field);
            validate();
        });

        field.addEventListener("input", () => {
            if (validatedFields.has(field)) {
                validate();
            }
        });
    });

    agreementField.addEventListener("change", () => {
        if (validatedFields.has(agreementField)) {
            validateAgreement();
        }
    });

    feedbackForm.addEventListener("submit", (event) => {
        event.preventDefault();
        let isFormValid = true;
        let firstInvalidField = null;

        fields.forEach(({ field, validate }) => {
            validatedFields.add(field);

            if (!validate()) {
                isFormValid = false;
                firstInvalidField ??= field;
            }
        });

        if (!isFormValid) {
            firstInvalidField.focus();
            return;
        }

        successDialog.showModal();
    });

    closeDialogButton.addEventListener("click", () => {
        successDialog.close();
    });

    successDialog.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") {
            return;
        }

        event.preventDefault();
        successDialog.close();
    });

    successDialog.addEventListener("close", () => {
        feedbackForm.reset();
        validatedFields = new WeakSet();
        fields.forEach(({ field, error }) => clearError(field, error));
        submitButton.focus();
    });
}
