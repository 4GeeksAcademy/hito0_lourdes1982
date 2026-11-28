"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const audienceRadios = [...document.querySelectorAll('input[name="audience"]')];
  const customerPanel = document.getElementById("customer-panel");
  const companyPanel = document.getElementById("company-panel");
  const customerForm = document.getElementById("customer-form");
  const companyForm = document.getElementById("company-form");
  const companyRouteRadios = [...document.querySelectorAll('input[name="companyRoute"]')];
  const commercialFields = document.getElementById("commercial-fields");
  const employmentFields = document.getElementById("employment-fields");
  const routeError = document.getElementById("company-route-error");
  const announcement = document.getElementById("dynamic-announcement");
  const touchedFields = new WeakSet();
  let activeAudience = null;

  function getFormSummary(form) {
    return document.getElementById(
      form === customerForm ? "customer-error-summary" : "company-error-summary",
    );
  }

  function getFormSuccess(form) {
    return document.getElementById(
      form === customerForm ? "customer-success" : "company-success",
    );
  }

  function getErrorMessageElement(control) {
    return document.getElementById(`${control.id}-error`);
  }

  function setControlError(control, message) {
    const errorElement = getErrorMessageElement(control);
    if (errorElement) {
      errorElement.textContent = message;
    }

    if (message) {
      control.setAttribute("aria-invalid", "true");
    } else {
      control.removeAttribute("aria-invalid");
    }
  }

  function setRouteError(message) {
    routeError.textContent = message;
    companyRouteRadios.forEach((radio) => {
      if (message) {
        radio.setAttribute("aria-invalid", "true");
      } else {
        radio.removeAttribute("aria-invalid");
      }
    });
  }

  function clearFormFeedback(form) {
    form.querySelectorAll("input, select, textarea").forEach((control) => {
      touchedFields.delete(control);
      setControlError(control, "");
    });

    const summary = getFormSummary(form);
    summary.replaceChildren();
    summary.hidden = true;
    getFormSuccess(form).hidden = true;
    delete form.dataset.attempted;

    if (form === companyForm) {
      setRouteError("");
    }
  }

  function setCompanyRoute(announceChange) {
    clearFormFeedback(companyForm);

    const selectedRoute = companyRouteRadios.find((radio) => radio.checked)?.value;
    const showCommercial = selectedRoute === "comercial";
    const showEmployment = selectedRoute === "empleo";

    commercialFields.hidden = !showCommercial;
    commercialFields.disabled = !showCommercial;
    employmentFields.hidden = !showEmployment;
    employmentFields.disabled = !showEmployment;

    if (announceChange && selectedRoute) {
      announcement.textContent = showCommercial
        ? "Se muestran las preguntas del recorrido comercial."
        : "Se muestran las preguntas del recorrido de empleo.";
    }
  }

  function setAudience(value, announceChange) {
    if (activeAudience && activeAudience !== value) {
      clearFormFeedback(activeAudience === "clientes" ? customerForm : companyForm);
    }

    activeAudience = value;
    const showCustomer = value === "clientes";
    customerPanel.hidden = !showCustomer;
    companyPanel.hidden = showCustomer;

    if (!showCustomer) {
      setCompanyRoute(false);
    }

    if (announceChange) {
      announcement.textContent = showCustomer
        ? "Se muestra el formulario de clientes."
        : "Se muestra el formulario de empresa. Elige Comercial o Empleo.";
    }
  }

  function validateControl(control) {
    const value = control.value.trim();

    if (control.required && !value) {
      return "Este campo es obligatorio.";
    }

    if (!value) {
      return "";
    }

    if (control.maxLength >= 0 && value.length > control.maxLength) {
      return `No superes los ${control.maxLength} caracteres.`;
    }

    if (control.id.endsWith("-name") && value.length < 2) {
      return "Escribe al menos 2 caracteres.";
    }

    if (control.type === "email" && control.validity.typeMismatch) {
      return "Introduce un correo electrónico con formato válido.";
    }

    if (control.type === "tel") {
      const digits = value.replace(/\D/g, "");
      if (!/^[+\d\s().-]+$/.test(value) || digits.length < 7 || digits.length > 15) {
        return "Introduce entre 7 y 15 dígitos; puedes usar +, espacios, guiones y paréntesis.";
      }
    }

    if (control.type === "url") {
      try {
        const url = new URL(value);
        if (!["http:", "https:"].includes(url.protocol) || !url.hostname) {
          return "Introduce una URL completa que empiece por http:// o https://.";
        }
      } catch {
        return "Introduce una URL completa que empiece por http:// o https://.";
      }
    }

    return "";
  }

  function getLabelText(control) {
    if (control.name === "companyRoute") {
      return "Tipo de recorrido";
    }

    const label = [...document.querySelectorAll("label[for]")].find(
      (candidate) => candidate.htmlFor === control.id,
    );
    return label?.textContent.replace(/\s+/g, " ").replace(/\s*\((obligatorio|opcional)\)/i, "").trim() || "Campo";
  }

  function getActiveControls(form) {
    const root = form === customerForm
      ? form
      : companyRouteRadios.find((radio) => radio.checked)?.value === "comercial"
        ? commercialFields
        : employmentFields;

    return [...root.querySelectorAll("input, select, textarea")].filter(
      (control) => control.type !== "radio" && !control.matches(":disabled"),
    );
  }

  function validateForm(form) {
    const issues = [];

    if (form === companyForm) {
      const selectedRoute = companyRouteRadios.find((radio) => radio.checked);
      const message = selectedRoute ? "" : "Selecciona Comercial o Empleo.";
      setRouteError(message);

      if (!selectedRoute) {
        issues.push({
          control: companyRouteRadios[0],
          label: "Tipo de recorrido",
          message,
        });
        return issues;
      }
    }

    getActiveControls(form).forEach((control) => {
      const message = validateControl(control);
      setControlError(control, message);
      if (message) {
        issues.push({ control, label: getLabelText(control), message });
      }
    });

    return issues;
  }

  function renderErrorSummary(form, issues, focusSummary) {
    const summary = getFormSummary(form);
    summary.replaceChildren();

    if (!issues.length) {
      summary.hidden = true;
      return;
    }

    const heading = document.createElement("p");
    heading.className = "font-bold";
    heading.textContent = issues.length === 1
      ? "Hay un campo que necesita atención:"
      : `Hay ${issues.length} campos que necesitan atención:`;

    const list = document.createElement("ul");
    list.className = "mt-2 list-inside list-disc space-y-1";
    issues.forEach(({ control, label, message }) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.className = "underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8d351f]";
      link.href = `#${control.id}`;
      link.textContent = `${label}: ${message}`;
      item.append(link);
      list.append(item);
    });

    summary.append(heading, list);
    summary.hidden = false;
    if (focusSummary) {
      summary.focus();
    }
  }

  function updateField(form, control) {
    setControlError(control, validateControl(control));
    if (form.dataset.attempted === "true") {
      renderErrorSummary(form, validateForm(form), false);
    }
  }

  function isEditableControl(target) {
    return target instanceof HTMLElement
      && target.matches("input:not([type=radio]), select, textarea")
      && !target.matches(":disabled");
  }

  function connectForm(form) {
    form.querySelectorAll("button").forEach((button) => {
      button.disabled = false;
    });

    form.addEventListener("focusout", (event) => {
      if (isEditableControl(event.target)) {
        touchedFields.add(event.target);
        updateField(form, event.target);
      }
    });

    form.addEventListener("input", (event) => {
      if (isEditableControl(event.target)
        && (touchedFields.has(event.target) || form.dataset.attempted === "true")) {
        updateField(form, event.target);
      }
    });

    form.addEventListener("change", (event) => {
      if (isEditableControl(event.target)) {
        touchedFields.add(event.target);
        updateField(form, event.target);
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      form.dataset.attempted = "true";
      getFormSuccess(form).hidden = true;

      const issues = validateForm(form);
      renderErrorSummary(form, issues, issues.length > 0);

      if (!issues.length) {
        getFormSuccess(form).hidden = false;
      }
    });

    form.addEventListener("reset", () => {
      window.setTimeout(() => {
        clearFormFeedback(form);
        if (form === companyForm) {
          setCompanyRoute(false);
          announcement.textContent = "El formulario de empresa se ha limpiado. Elige Comercial o Empleo.";
        }
      }, 0);
    });
  }

  audienceRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      if (radio.checked) {
        setAudience(radio.value, true);
      }
    });
  });

  companyRouteRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      if (radio.checked) {
        setCompanyRoute(true);
      }
    });
  });

  connectForm(customerForm);
  connectForm(companyForm);
  setAudience(audienceRadios.find((radio) => radio.checked)?.value || "clientes", false);
  setCompanyRoute(false);
});