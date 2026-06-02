const markdownInput = document.getElementById("markdownInput");
const output = document.getElementById("output");

const charCount = document.getElementById("charCount");
const wordCount = document.getElementById("wordCount");

function updatePreview() {
    const text = markdownInput.value;

    output.innerHTML = marked.parse(text);

    charCount.textContent = text.length;

    const words = text.trim()
        ? text.trim().split(/\s+/).length
        : 0;

    wordCount.textContent = words;
}


markdownInput.addEventListener("input", updatePreview);


updatePreview();