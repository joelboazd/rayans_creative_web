/* ==========================================================================
   RAYANS CREATIVE - REUSABLE MULTI-FORM RENDERER + LIVE PHONE VALIDATION
   File: assets/js/rc-forms.js
   Supported types: data-rc-form="contact" | "quote" | "career" | "subscriber"
   ========================================================================== */
(function () {
  "use strict";

  const GENERAL_EMAIL = "joel.rayanscreative@gmail.com";
  const HR_EMAIL = "joel.rayanscreative@gmail.com";
  const MAX_RESUME_BYTES = 5 * 1024 * 1024;
  const ALLOWED_RESUME_EXTS = [".pdf", ".doc", ".docx"];

  const IS_LOCAL =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.protocol === "file:";
  const DEFAULT_API_ENDPOINT =
    window.RC_FORM_ENDPOINT ||
    (IS_LOCAL && window.location.port !== "8080"
      ? "http://localhost:8080/api/leads"
      : "/api/leads");

  const COUNTRIES = {
    IN: {
      name: "India (+91)",
      dial: "+91",
      flag: "🇮🇳",
      length: 10,
      pattern: /^[6-9][0-9]{9}$/,
      example: "9876543210",
      rule: "Must start with 6, 7, 8 or 9."
    },
    AE: {
      name: "UAE (+971)",
      dial: "+971",
      flag: "🇦🇪",
      length: 9,
      pattern: /^5[0-9]{8}$/,
      example: "501234567",
      rule: "Must start with 5."
    },
    SA: {
      name: "Saudi Arabia (+966)",
      dial: "+966",
      flag: "🇸🇦",
      length: 9,
      pattern: /^5[0-9]{8}$/,
      example: "512345678",
      rule: "Must start with 5."
    },
    QA: {
      name: "Qatar (+974)",
      dial: "+974",
      flag: "🇶🇦",
      length: 8,
      pattern: /^[3567][0-9]{7}$/,
      example: "55123456",
      rule: "Must start with 3, 5, 6 or 7."
    },
    OM: {
      name: "Oman (+968)",
      dial: "+968",
      flag: "🇴🇲",
      length: 8,
      pattern: /^[79][0-9]{7}$/,
      example: "91234567",
      rule: "Must start with 7 or 9."
    },
    KW: {
      name: "Kuwait (+965)",
      dial: "+965",
      flag: "🇰🇼",
      length: 8,
      pattern: /^(?:41[0-9]{6}|[569][0-9]{7})$/,
      example: "51234567",
      rule: "Must start with 41, 5, 6 or 9."
    },
    GB: {
      name: "UK (+44)",
      dial: "+44",
      flag: "🇬🇧",
      length: 10,
      pattern: /^7[0-9]{9}$/,
      example: "7123456789",
      rule: "Must start with 7, without leading 0."
    },
    US: {
      name: "USA (+1)",
      dial: "+1",
      flag: "🇺🇸",
      length: 10,
      pattern: /^[2-9][0-9]{2}[2-9][0-9]{6}$/,
      example: "2125550123",
      rule: "Enter a valid 10-digit US number."
    }
  };

  function buildCountryDropdown(uid) {
    const defaultCountry = COUNTRIES.IN;
    const listItems = Object.keys(COUNTRIES)
      .map(function (iso) {
        const c = COUNTRIES[iso];
        const isSelected = iso === "IN" ? "true" : "false";
        return `
          <li role="option" aria-selected="${isSelected}" data-iso="${iso}" tabindex="-1">
            <span class="rc-flag-box" aria-hidden="true">${c.flag}</span>
            <span>${c.name}</span>
          </li>
        `;
      })
      .join("");

    return `
      <div class="rc-country-select" data-rc-country-select>
        <input id="${uid}-code" name="country_code" type="hidden" value="IN" />
        <button
          type="button"
          class="rc-country-trigger"
          aria-haspopup="listbox"
          aria-expanded="false"
          aria-labelledby="${uid}-code-label"
        >
          <span class="rc-flag-box" data-rc-selected-flag aria-hidden="true">${defaultCountry.flag}</span>
          <span class="rc-country-text" data-rc-selected-text>${defaultCountry.name}</span>
          <span class="rc-country-chevron" aria-hidden="true">&#9662;</span>
        </button>
        <ul class="rc-country-menu" role="listbox" tabindex="-1" hidden>
          ${listItems}
        </ul>
      </div>
    `;
  }

  function buildFieldsByType(type, uid, messagePlaceholder) {
    if (type === "subscriber") {
      return `
        <div>
          <label for="${uid}-name" class="rc-lead-card__label">Your Name</label>
          <input id="${uid}-name" name="full_name" type="text" class="rc-lead-card__control" placeholder="Enter Your Name" />
        </div>
        <div>
          <label for="${uid}-email" class="rc-lead-card__label">Email Address<span class="rc-lead-card__req">*</span></label>
          <input id="${uid}-email" name="email" type="email" class="rc-lead-card__control" placeholder="Enter Your Email Address" required />
        </div>
      `;
    }

    if (type === "quote") {
      return `
        <div>
          <label for="${uid}-name" class="rc-lead-card__label">Full Name<span class="rc-lead-card__req">*</span></label>
          <input id="${uid}-name" name="full_name" type="text" class="rc-lead-card__control" placeholder="Enter Your Name" required />
        </div>

        <div>
          <label for="${uid}-brand" class="rc-lead-card__label">Brand / Company Name</label>
          <input id="${uid}-brand" name="brand_name" type="text" class="rc-lead-card__control" placeholder="Your Brand / Business" />
        </div>

        <div class="rc-lead-card__field--full">
          <label for="${uid}-email" class="rc-lead-card__label">Email Address<span class="rc-lead-card__req">*</span></label>
          <input id="${uid}-email" name="email" type="email" class="rc-lead-card__control" placeholder="Enter Email Address" required />
        </div>

        <div>
          <label id="${uid}-code-label" for="${uid}-code" class="rc-lead-card__label">Country Code<span class="rc-lead-card__req">*</span></label>
          ${buildCountryDropdown(uid)}
        </div>

        <div>
          <label for="${uid}-phone" class="rc-lead-card__label">Phone Number<span class="rc-lead-card__req">*</span></label>
          <input id="${uid}-phone" name="phone_number" type="tel" class="rc-lead-card__control" placeholder="9876543210" required />
        </div>

        <div>
          <label for="${uid}-service" class="rc-lead-card__label">Service Interested In<span class="rc-lead-card__req">*</span></label>
          <select id="${uid}-service" name="service_interest" class="rc-lead-card__control" required>
            <option value="">Select a Service</option>
            <option value="SEO & AEO/GEO">SEO &amp; AI Search (AEO / GEO)</option>
            <option value="Social Media & Reels">Social Media &amp; Reels Marketing</option>
            <option value="Meta & Google Ads">Meta &amp; Google Lead Ads</option>
            <option value="Website Development">Website Design &amp; Development</option>
            <option value="Branding & Identity">Branding &amp; Visual Identity</option>
            <option value="Video Production">Commercial Video Production</option>
            <option value="360 Full-Stack Growth">360° Full-Stack Growth Package</option>
          </select>
        </div>

        <div>
          <label for="${uid}-budget" class="rc-lead-card__label">Estimated Monthly / Project Budget</label>
          <select id="${uid}-budget" name="budget_range" class="rc-lead-card__control">
            <option value="">Select Budget Range</option>
            <option value="₹12,000 - ₹20,000">₹12,000 – ₹20,000</option>
            <option value="₹20,000 - ₹35,000">₹20,000 – ₹35,000</option>
            <option value="₹35,000 - ₹50,000">₹35,000 – ₹50,000</option>
            <option value="₹50,000+">₹50,000+</option>
          </select>
        </div>

        <div class="rc-lead-card__field--full">
          <label for="${uid}-msg" class="rc-lead-card__label">Project Goals &amp; Details</label>
          <textarea id="${uid}-msg" name="message" rows="3" class="rc-lead-card__control rc-lead-card__textarea" placeholder="${messagePlaceholder}"></textarea>
        </div>
      `;
    }

    if (type === "career") {
      return `
        <div>
          <label for="${uid}-name" class="rc-lead-card__label">Full Name<span class="rc-lead-card__req">*</span></label>
          <input id="${uid}-name" name="full_name" type="text" class="rc-lead-card__control" placeholder="Enter Your Full Name" required />
        </div>

        <div>
          <label for="${uid}-email" class="rc-lead-card__label">Email Address<span class="rc-lead-card__req">*</span></label>
          <input id="${uid}-email" name="email" type="email" class="rc-lead-card__control" placeholder="Enter Email Address" required />
        </div>

        <div>
          <label id="${uid}-code-label" for="${uid}-code" class="rc-lead-card__label">Country Code<span class="rc-lead-card__req">*</span></label>
          ${buildCountryDropdown(uid)}
        </div>

        <div>
          <label for="${uid}-phone" class="rc-lead-card__label">Phone Number<span class="rc-lead-card__req">*</span></label>
          <input id="${uid}-phone" name="phone_number" type="tel" class="rc-lead-card__control" placeholder="9876543210" required />
        </div>

        <div>
          <label for="${uid}-role" class="rc-lead-card__label">Position Applying For<span class="rc-lead-card__req">*</span></label>
          <select id="${uid}-role" name="job_role" class="rc-lead-card__control" required>
            <option value="">Select Position</option>
            <option value="Digital Marketing Executive">Digital Marketing Executive</option>
            <option value="SEO & Content Specialist">SEO &amp; Content Specialist</option>
            <option value="Graphic Designer">Graphic Designer</option>
            <option value="Video Editor & Videographer">Video Editor &amp; Videographer</option>
            <option value="Web Developer">Web Developer (WordPress / Full-Stack)</option>
            <option value="Internship">Internship</option>
          </select>
        </div>

        <div>
          <label for="${uid}-portfolio" class="rc-lead-card__label">Portfolio / LinkedIn URL</label>
          <input id="${uid}-portfolio" name="portfolio_url" type="url" class="rc-lead-card__control" placeholder="https://..." />
        </div>

        <div class="rc-lead-card__field--full">
          <label for="${uid}-resume" class="rc-lead-card__label">Upload Resume (PDF / DOC / DOCX, max 5MB)<span class="rc-lead-card__req">*</span></label>
          <input id="${uid}-resume" name="resume_file" type="file" accept=".pdf,.doc,.docx" class="rc-lead-card__control" required />
        </div>

        <div class="rc-lead-card__field--full">
          <label for="${uid}-msg" class="rc-lead-card__label">Cover Note / Experience Summary</label>
          <textarea id="${uid}-msg" name="message" rows="3" class="rc-lead-card__control rc-lead-card__textarea" placeholder="Tell us briefly about your skills and experience..."></textarea>
        </div>
      `;
    }

    return `
      <div>
        <label for="${uid}-name" class="rc-lead-card__label">Full Name</label>
        <input id="${uid}-name" name="full_name" type="text" class="rc-lead-card__control" placeholder="Enter Your Name" />
      </div>

      <div>
        <label for="${uid}-brand" class="rc-lead-card__label">Brand Name</label>
        <input id="${uid}-brand" name="brand_name" type="text" class="rc-lead-card__control" placeholder="Your Brand / Business" />
      </div>

      <div class="rc-lead-card__field--full">
        <label for="${uid}-email" class="rc-lead-card__label">Email Address<span class="rc-lead-card__req">*</span></label>
        <input id="${uid}-email" name="email" type="email" class="rc-lead-card__control" placeholder="Enter Email Address" required />
      </div>

      <div>
        <label id="${uid}-code-label" for="${uid}-code" class="rc-lead-card__label">Country Code<span class="rc-lead-card__req">*</span></label>
        ${buildCountryDropdown(uid)}
      </div>

      <div>
        <label for="${uid}-phone" class="rc-lead-card__label">Phone Number<span class="rc-lead-card__req">*</span></label>
        <input id="${uid}-phone" name="phone_number" type="tel" class="rc-lead-card__control" placeholder="9876543210" required />
      </div>

      <div class="rc-lead-card__field--full">
        <label for="${uid}-msg" class="rc-lead-card__label">Send a Message</label>
        <textarea id="${uid}-msg" name="message" rows="3" class="rc-lead-card__control rc-lead-card__textarea" placeholder="${messagePlaceholder}"></textarea>
      </div>
    `;
  }

  function buildFormHTML(type, uid, eyebrow, title, messagePlaceholder, submitLabel) {
    return `
      <div class="rc-lead-card rc-lead-card--${type}">
        <span class="rc-lead-card__eyebrow">${eyebrow}</span>
        <h3 class="rc-lead-card__title">${title}</h3>
        <form id="${uid}" class="rc-unified-form" novalidate>
          <div class="rc-lead-card__grid">
            ${buildFieldsByType(type, uid, messagePlaceholder)}
          </div>

          <div class="rc-lead-card__actions">
            <button type="submit" class="rc-lead-card__submit">${submitLabel}</button>
          </div>
          <div id="${uid}-status" class="rc-lead-card__status" role="status" aria-live="polite" hidden></div>
        </form>
      </div>
    `;
  }

  function initializeCountrySelect(form) {
    const wrapper = form.querySelector("[data-rc-country-select]");
    if (!wrapper) return null;

    const hiddenInput = wrapper.querySelector('input[name="country_code"]');
    const trigger = wrapper.querySelector(".rc-country-trigger");
    const menu = wrapper.querySelector(".rc-country-menu");
    const flagEl = wrapper.querySelector("[data-rc-selected-flag]");
    const textEl = wrapper.querySelector("[data-rc-selected-text]");
    const options = Array.from(menu.querySelectorAll('li[role="option"]'));

    function closeMenu() {
      menu.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
    }

    function openMenu() {
      menu.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
    }

    function selectCountry(iso) {
      const config = COUNTRIES[iso];
      if (!config) return;

      hiddenInput.value = iso;
      flagEl.textContent = config.flag;
      textEl.textContent = config.name;

      options.forEach(function (opt) {
        opt.setAttribute("aria-selected", opt.dataset.iso === iso ? "true" : "false");
      });

      hiddenInput.dispatchEvent(new Event("change", { bubbles: true }));
      closeMenu();
    }

    trigger.addEventListener("click", function () {
      if (menu.hidden) openMenu();
      else closeMenu();
    });

    options.forEach(function (opt) {
      opt.addEventListener("click", function () {
        selectCountry(opt.dataset.iso);
        trigger.focus();
      });
    });

    document.addEventListener("click", function (e) {
      if (!wrapper.contains(e.target)) closeMenu();
    });

    wrapper.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeMenu();
        trigger.focus();
        return;
      }

      if (!menu.hidden && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        const currentIndex = options.indexOf(document.activeElement);
        const delta = e.key === "ArrowDown" ? 1 : -1;
        const nextIndex =
          currentIndex === -1
            ? 0
            : (currentIndex + delta + options.length) % options.length;
        options[nextIndex].focus();
      }
    });

    options.forEach(function (opt) {
      opt.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectCountry(opt.dataset.iso);
          trigger.focus();
        }
      });
    });

    return selectCountry;
  }

  function initializePhone(form, index) {
    if (form.dataset.rcPhoneInitialized === "yes") return null;

    const country = form.querySelector('input[name="country_code"]');
    const phone = form.querySelector('input[name="phone_number"]');
    if (!country || !phone) return null;

    form.dataset.rcPhoneInitialized = "yes";
    phone.type = "tel";
    phone.inputMode = "numeric";
    phone.autocomplete = "tel-national";
    phone.spellcheck = false;

    const hint = document.createElement("div");
    hint.className = "rc-phone-live-hint";
    hint.id = "rc-phone-hint-" + index;
    hint.setAttribute("aria-live", "polite");
    hint.style.fontFamily = '"Inter", "Mulish", sans-serif';
    hint.style.fontSize = "13px";
    hint.style.lineHeight = "1.6";
    hint.style.marginTop = "6px";

    phone.insertAdjacentElement("afterend", hint);

    function showMessage(message, state) {
      hint.textContent = message;
      const colors = { info: "#697568", valid: "#32572B", invalid: "#B42318" };
      hint.style.color = colors[state] || colors.info;
      if (state === "invalid") phone.setAttribute("aria-invalid", "true");
      else phone.removeAttribute("aria-invalid");
    }

    function validate(showIncompleteError) {
      const code = (country.value || "").toUpperCase();
      const config = COUNTRIES[code];
      if (!config) {
        showMessage("Please select a valid country.", "invalid");
        return false;
      }

      phone.maxLength = config.length;
      phone.placeholder = config.example;

      const number = phone.value.replace(/\D/g, "");
      const count = number.length;

      if (count === 0) {
        showMessage(config.name + ": Enter " + config.length + " digits. " + config.rule, "info");
        return false;
      }

      if (config.pattern.test(number)) {
        showMessage("Valid " + config.name + " phone number format.", "valid");
        return true;
      }

      if (count < config.length) {
        const remaining = config.length - count;
        showMessage(
          count + "/" + config.length + " digits entered. " + remaining + " more needed.",
          showIncompleteError ? "invalid" : "info"
        );
        return false;
      }

      showMessage("Invalid " + config.name + " phone number. " + config.rule, "invalid");
      return false;
    }

    phone.addEventListener("input", function () {
      const config = COUNTRIES[(country.value || "").toUpperCase()];
      let digits = phone.value.replace(/\D/g, "");
      if (config) digits = digits.slice(0, config.length);
      if (phone.value !== digits) phone.value = digits;
      validate(false);
    });

    phone.addEventListener("blur", function () {
      validate(true);
    });

    country.addEventListener("change", function () {
      const config = COUNTRIES[(country.value || "").toUpperCase()];
      if (config && phone.value.length > config.length) {
        phone.value = phone.value.slice(0, config.length);
      }
      validate(false);
    });

    validate(false);
    return validate;
  }

  function validateResumeFile(file) {
    if (!file) return "Please attach your resume (PDF, DOC, or DOCX).";
    const lowerName = file.name.toLowerCase();
    const hasValidExt = ALLOWED_RESUME_EXTS.some(function (ext) {
      return lowerName.endsWith(ext);
    });
    if (!hasValidExt) {
      return "Only PDF, DOC, and DOCX files are accepted.";
    }
    if (file.size > MAX_RESUME_BYTES) {
      return "Resume file must be 5 MB or smaller.";
    }
    return "";
  }

  async function submitPayload(payload, resumeFile) {
    if (!DEFAULT_API_ENDPOINT) throw new Error("No API endpoint configured");

    let response;
    if (resumeFile) {
      const formData = new FormData();
      Object.keys(payload).forEach(function (key) {
        formData.append(key, payload[key]);
      });
      formData.append("resume", resumeFile);

      response = await fetch(DEFAULT_API_ENDPOINT, {
        method: "POST",
        body: formData
      });
    } else {
      response = await fetch(DEFAULT_API_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    }

    if (!response.ok) {
      const errText = await response.text().catch(function () {
        return "";
      });
      throw new Error("Server returned " + response.status + (errText ? ": " + errText : ""));
    }
    return response.json();
  }

  function start() {
    document.querySelectorAll("[data-rc-form]").forEach(function (mount, idx) {
      if (mount.dataset.rcMounted === "true") return;
      mount.dataset.rcMounted = "true";

      const rawType = (mount.getAttribute("data-rc-form") || "contact").toLowerCase();
      const formType = ["contact", "quote", "career", "subscriber"].includes(rawType) ? rawType : "contact";
      const formSource = mount.getAttribute("data-rc-source") || rawType;

      const defaultEyebrows = {
        contact: "Free Growth Audit",
        quote: "Request a Quote",
        career: "Join Our Team",
        subscriber: "Newsletter"
      };
      const defaultTitles = {
        contact: "Let's Build Something Great Together",
        quote: "Get a Custom Growth Proposal",
        career: "Apply for a Role at Rayans Creative",
        subscriber: "Subscribe to Our Growth Insights"
      };
      const defaultSubmits = {
        contact: "Submit",
        quote: "Get A Quote",
        career: "Submit Application",
        subscriber: "Subscribe"
      };

      const successMessages = {
        contact: {
          title: "Your Enquiry Has Been Received!",
          desc: "Thank you for contacting Rayans Creative. Our team will get back to you soon."
        },
        quote: {
          title: "Your Quote Request Has Been Received!",
          desc: "Thank you for reaching out to Rayans Creative. Our growth strategists will share your custom proposal shortly."
        },
        career: {
          title: "Your Application Has Been Received!",
          desc: "Thank you for applying to Rayans Creative. Our HR team will review your profile and contact you soon."
        },
        subscriber: {
          title: "Subscription Confirmed!",
          desc: "Thank you for subscribing to Rayans Creative. You will receive our latest growth insights soon."
        }
      };

      const eyebrow = mount.getAttribute("data-rc-eyebrow") || defaultEyebrows[formType];
      const title = mount.getAttribute("data-rc-title") || defaultTitles[formType];
      const submitLabel = mount.getAttribute("data-rc-submit") || defaultSubmits[formType];
      const msgPlaceholder =
        mount.getAttribute("data-rc-msg-placeholder") || "Tell us about your project or enquiry...";
      const uid = `rcForm_${formType}_${idx}`;

      mount.innerHTML = buildFormHTML(formType, uid, eyebrow, title, msgPlaceholder, submitLabel);

      const formEl = document.getElementById(uid);
      const statusEl = document.getElementById(`${uid}-status`);
      const submitBtn = formEl.querySelector('button[type="submit"]');

      const resetCountry = initializeCountrySelect(formEl);
      const validatePhone = initializePhone(formEl, idx);

      function showStatus(msg, isError) {
        statusEl.hidden = false;
        statusEl.classList.toggle("is-error", Boolean(isError));
        statusEl.classList.remove("is-success-box");
        statusEl.textContent = msg;
      }

      function showSuccessBox() {
        const copy = successMessages[formType] || successMessages.contact;
        statusEl.hidden = false;
        statusEl.classList.remove("is-error");
        statusEl.classList.add("is-success-box");
        statusEl.innerHTML = `
          <h3 class="rc-success-title">${copy.title}</h3>
          <p class="rc-success-description">${copy.desc}</p>
        `;
      }

      formEl.addEventListener("submit", async function (e) {
        e.preventDefault();

        const emailVal = formEl.elements.email.value.trim();
        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

        if (!emailValid) {
          showStatus("Please enter a valid email address.", true);
          formEl.elements.email.focus();
          return;
        }

        if (formType !== "subscriber") {
          const phoneValid = validatePhone ? validatePhone(true) : false;
          if (!phoneValid) {
            showStatus("Please enter a valid phone number for the selected country.", true);
            formEl.elements.phone_number.focus();
            return;
          }
        }

        if (formType === "quote" && !formEl.elements.service_interest.value) {
          showStatus("Please select the service you are interested in.", true);
          formEl.elements.service_interest.focus();
          return;
        }

        let resumeFile = null;
        if (formType === "career") {
          if (!formEl.elements.job_role.value) {
            showStatus("Please select the position you are applying for.", true);
            formEl.elements.job_role.focus();
            return;
          }
          const fileInput = formEl.elements.resume_file;
          resumeFile = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
          const fileError = validateResumeFile(resumeFile);
          if (fileError) {
            showStatus(fileError, true);
            if (fileInput) fileInput.focus();
            return;
          }
        }

        const payload = {
          form_type: formType,
          form_source: formSource,
          page_url: window.location.href,
          full_name: formEl.elements.full_name ? formEl.elements.full_name.value.trim() : "",
          email: emailVal,
          submitted_at: new Date().toISOString()
        };

        if (formType !== "subscriber") {
          const isoCode = (formEl.elements.country_code.value || "IN").toUpperCase();
          const countryCfg = COUNTRIES[isoCode] || COUNTRIES.IN;
          const cleanDigits = formEl.elements.phone_number.value.replace(/\D/g, "");
          payload.country_code = isoCode;
          payload.country_name = countryCfg.name;
          payload.phone = `${countryCfg.dial} ${cleanDigits}`;
          payload.message = formEl.elements.message ? formEl.elements.message.value.trim() : "";
        }

        if (formType === "contact" || formType === "quote") {
          payload.brand_name = formEl.elements.brand_name ? formEl.elements.brand_name.value.trim() : "";
        }

        if (formType === "quote") {
          payload.service_interest = formEl.elements.service_interest.value;
          payload.budget_range = formEl.elements.budget_range ? formEl.elements.budget_range.value : "";
        }

        if (formType === "career") {
          payload.job_role = formEl.elements.job_role.value;
          payload.portfolio_url = formEl.elements.portfolio_url ? formEl.elements.portfolio_url.value.trim() : "";
          payload.resume_filename = resumeFile ? resumeFile.name : "";
        }

        showStatus(
          formType === "subscriber" ? "Subscribing..." : "Submitting your details...",
          false
        );
        if (submitBtn) submitBtn.disabled = true;

        const targetMail = formType === "career" ? HR_EMAIL : GENERAL_EMAIL;

        try {
          await submitPayload(payload, resumeFile);
          showSuccessBox();
          formEl.reset();
          if (formEl.elements.phone_number) formEl.elements.phone_number.value = "";
          if (resetCountry) resetCountry("IN");
          if (validatePhone) validatePhone(false);
        } catch (err) {
          console.error("RC Form API error:", err);
          if (IS_LOCAL) {
            showStatus(
              "API Error: " + (err && err.message ? err.message : "Failed to reach server"),
              true
            );
          } else {
            showStatus(`Opening email client to send to ${targetMail}...`, false);
            const subject = encodeURIComponent(
              `Rayans Creative [${formType.toUpperCase()}] - ${payload.full_name || payload.email}`
            );
            const body = encodeURIComponent(
              Object.keys(payload)
                .map(function (k) {
                  return `${k}: ${payload[k]}`;
                })
                .join("\n")
            );
            window.location.href = `mailto:${targetMail}?subject=${subject}&body=${body}`;
          }
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();