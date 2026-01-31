const form = document.getElementById("shortenForm");
const input = document.getElementById("longUrl");
const customInput = document.getElementById("customCode");
const btn = document.getElementById("shortenBtn");
const result = document.getElementById("result");

function setLoading(isLoading) {
  btn.disabled = isLoading;
  btn.textContent = isLoading ? "Shortening..." : "Shorten URL";
}

function showError(message) {
  result.className = "result error";
  result.textContent = message;
}

function showLink(shortUrl) {
  result.className = "result";
  result.innerHTML = `Short URL: <a href="${shortUrl}" target="_blank" rel="noopener noreferrer">${shortUrl}</a>`;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const longUrl = input.value.trim();
  const customCode = customInput.value.trim();
  if (!longUrl) {
    showError("Please enter a URL.");
    return;
  }

  setLoading(true);
  result.textContent = "";

  try {
    const response = await fetch("/shorten", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ longUrl, customCode: customCode || undefined })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      showError(data.error || "Something went wrong.");
      return;
    }

    showLink(data.shortUrl);
  } catch (err) {
    showError("Network error. Is the server running?");
  } finally {
    setLoading(false);
  }
});

