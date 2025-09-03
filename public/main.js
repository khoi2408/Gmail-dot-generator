document.addEventListener("DOMContentLoaded", () => {
  const emailInput = document.getElementById("emailInput");
  const generateBtn = document.getElementById("generateBtn");
  const errorEl = document.getElementById("error");
  const resultsEl = document.getElementById("results");
  const countEl = document.getElementById("count");
  const copyBtn = document.getElementById("copyBtn");

  generateBtn.addEventListener("click", handleGenerate);
  copyBtn.addEventListener("click", handleCopyAll);
  emailInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      handleGenerate();
    }
  });

  function handleGenerate() {
    const email = emailInput.value.trim().toLowerCase();
    errorEl.textContent = "";
    resultsEl.innerHTML = "";
    countEl.textContent = "Total variations: 0";
    copyBtn.classList.add("hidden");

    if (!email) {
      errorEl.textContent = "Please enter an email address.";
      return;
    }

    const emailParts = email.split("@");
    if (
      emailParts.length !== 2 ||
      emailParts[0].length === 0 ||
      emailParts[1].length === 0
    ) {
      errorEl.textContent = "Please enter a valid email address.";
      return;
    }

    const [usernameWithPlus, domain] = emailParts;

    if (domain !== "gmail.com" && domain !== "googlemail.com") {
      errorEl.textContent =
        "This tool only works for @gmail.com or @googlemail.com addresses.";
      return;
    }

    const usernameParts = usernameWithPlus.split("+");
    const username = usernameParts[0].replace(/\./g, "");
    const alias =
      usernameParts.length > 1 ? `+${usernameParts.slice(1).join("+")}` : "";

    if (username.length === 0) {
      errorEl.textContent = "Username part cannot be empty.";
      return;
    }

    if (username.length > 18) {
      errorEl.textContent = `Username is too long (${
        username.length
      } chars). Max length is 18 characters.`;
      return;
    }

    const variations = generateDotVariations(username);
    const fullEmails = variations.map((v) => `${v}${alias}@${domain}`);

    fullEmails.forEach((email) => {
      const item = document.createElement("div");
      item.className = "result-item";
      item.textContent = email;
      item.addEventListener("click", () => copySingleEmail(item));
      resultsEl.appendChild(item);
    });

    countEl.textContent = `Total variations: ${fullEmails.length.toLocaleString()}`;
    if (fullEmails.length > 0) {
      copyBtn.classList.remove("hidden");
    }
  }

  function generateDotVariations(username) {
    const n = username.length - 1;
    if (n < 0) return [username];

    const variations = [];
    const limit = 1 << n;

    for (let i = 0; i < limit; i++) {
      let newUsername = username[0];
      for (let j = 0; j < n; j++) {
        const bitIndex = n - 1 - j;
        if ((i >> bitIndex) & 1) {
          newUsername += ".";
        }
        newUsername += username[j + 1];
      }
      variations.push(newUsername);
    }
    return variations;
  }

  function copySingleEmail(element) {
    const emailToCopy = element.textContent;
    navigator.clipboard
      .writeText(emailToCopy)
      .then(() => {
        const originalText = element.textContent;
        element.textContent = "Copied!";
        element.classList.add("copied");
        setTimeout(() => {
          element.textContent = originalText;
          element.classList.remove("copied");
        }, 1000);
      })
      .catch((err) => {
        console.error("Failed to copy text: ", err);
      });
  }

  function handleCopyAll() {
    const emailItems = resultsEl.querySelectorAll(".result-item");
    if (emailItems.length > 0) {
      const allEmails = Array.from(emailItems)
        .map((item) => item.textContent)
        .join("\n");

      navigator.clipboard
        .writeText(allEmails)
        .then(() => {
          const originalText = copyBtn.textContent;
          copyBtn.textContent = "Copied!";
          setTimeout(() => {
            copyBtn.textContent = originalText;
          }, 1500);
        })
        .catch((err) => {
          console.error("Failed to copy all emails: ", err);
        });
    }
  }
});