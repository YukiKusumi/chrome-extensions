//popup.js

async function runSummarize(addPrompt = "") {
    const resultEl = document.getElementById("result");
    resultEl.textContent = "🤔 思考中...";

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    const [{ result: text }] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        // 入力上限にぶつからないよう4000文字までにしとく
        func: () => document.body.innerText.slice(0, 4000),
    });

    // URLごとに保存するキーを作成
    const key = `summary_${tab.url}`;

    const response = await chrome.runtime.sendMessage({ action: "summarize", text, addPrompt });
    const summary = response.summary;

    // 保存（URL別）=>再表示した際に消えないようにするため
    await chrome.storage.local.set({ [key]: summary });

    // 表示
    resultEl.textContent = summary;
}

// 初期化
window.addEventListener("DOMContentLoaded", async () => {
    const resultEl = document.getElementById("result");
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const key = `summary_${tab.url}`;
    const data = await chrome.storage.local.get(key);

    if (data[key]) {
        resultEl.textContent = data[key];
    }

    // 要約ボタンで実行されるよ〜
    document.getElementById("summarizeBtn").addEventListener("click", async () => {
        const el = document.getElementById("addPrompt");
        const customPrompt = el ? el.value.trim() : "";
        runSummarize(customPrompt);
    });
});
