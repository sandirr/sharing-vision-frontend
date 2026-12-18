// Memberi tahu berapa karakter lagi yang dibutuhkan selagi pengguna mengetik.
// Tanpa JavaScript, form tetap berfungsi dengan keterangan "Minimal ... karakter".
for (const input of document.querySelectorAll("[data-count]")) {
  const help = document.getElementById(`${input.name}-help`);
  const hint = help.querySelector("[data-hint]");
  const track = help.querySelector("[data-track]");
  const bar = track.firstElementChild;
  track.hidden = false;

  const update = () => {
    const length = [...input.value.trim()].length;
    const missing = input.minLength - length;
    bar.style.width = `${Math.min(100, (length / input.minLength) * 100)}%`;
    bar.classList.toggle("bg-publish", missing <= 0);
    bar.classList.toggle("bg-draft", missing > 0);
    if (length === 0) hint.textContent = `Minimal ${input.minLength} karakter`;
    else if (missing > 0) hint.textContent = `${missing} karakter lagi`;
    else hint.textContent = `Cukup! ${length} karakter`;
  };
  input.addEventListener("input", update);
  update();
}
