const quoteText = document.querySelector("#quote-text");
const newQuoteBtn = document.querySelector("#new-quote");
const form = document.querySelector("#quote-form");
const input = document.querySelector("#quote-input");
const message = document.querySelector("#message");

newQuoteBtn.addEventListener("click", async () => {
  try {
    const res = await fetch("/api/quotes");
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    quoteText.textContent = data.quote;
  } catch (err) {
    quoteText.textContent = "Couldn't load a quote.";
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // no redirect
  try {
    const res = await fetch("/api/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quote: input.value }),
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    message.textContent = "Quote saved!";
  } catch (err) {
    message.textContent = "Couldn't save the quote.";
  }
});
