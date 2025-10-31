// background.js

// 開くタブ数の最大値(人間の集中力の限界に基づいてこのくらいの数値で設定)
const TAB_LIMIT = 20;

// タブ数をチェックする間隔(ミリ秒)
const CHECK_INTERVAL = 5000;

// 無視するドメインのリスト(結局使わないかも)
const ignoredDomains = ['example.com', 'example+1.com'];

// タブ数をチェック
async function checkTabs() {
    const tabs = await chrome.tabs.query({});
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab) return;

    // 実際に表示させるメッセージはこの辺に
    let message = `現在 ${tabs.length} / 上限 ${TAB_LIMIT}`;
    let title = "🚨タブが多すぎます！";

    // ここで判定
    if (tabs.length > TAB_LIMIT) {
        await showInPageAlert(activeTab.id, {
            idSuffix: "summary-alert",
            title,
            message
        });
    }
}

// ページ上ポップアップ（常駐&閉じるボタンあり）
async function showInPageAlert(tabId, { idSuffix, title, message }) {
    try {
        await chrome.scripting.executeScript({
            target: { tabId },
            func: ({ idSuffix, title, message }) => {
                const uniqueId = `tab-watcher-popup-${idSuffix}`;
                if (document.getElementById(uniqueId)) return; // 既に表示中なら再生成しない

                // コンテナ要素の生成（なければ作成）
                let container = document.getElementById("tab-watcher-container");
                if (!container) {
                    container = document.createElement("div");
                    container.id = "tab-watcher-container";
                    container.style = `
                        position: fixed;
                        top: 20px;
                        right: 20px;
                        display: flex;
                        flex-direction: column;
                        gap: 10px;
                        z-index: 2147483647;
                    `;
                    document.body.appendChild(container);
                }

                // ポップアップ本体
                const box = document.createElement("div");
                box.id = uniqueId;
                // ポップアップ中身（このへんはAIに書かせて良さそう）
                box.style = `
                    background: #007bff;
                    color: #fff;
                    font-family: sans-serif;
                    padding: 14px 18px 18px 18px;
                    border-radius: 10px;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                    max-width: 340px;
                    line-height: 1.4;
                    animation: fadein 0.4s ease-out;
                `;
                box.innerHTML = `
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <strong style="font-size:16px;">${title}</strong>
                        <button id="${uniqueId}-close" style="
                            background:transparent;
                            border:none;
                            color:#fff;
                            font-size:18px;
                            cursor:pointer;
                            line-height:1;
                        ">✖️</button>
                    </div>
                    <div style="margin-top:6px;font-size:14px;word-break:break-all;">${message}</div>
                    <style>
                        @keyframes fadein {
                            from { opacity: 0; transform: translateY(-10px); }
                            to { opacity: 1; transform: translateY(0); }
                        }
                    </style>
                `;

                container.appendChild(box);

                // 閉じるボタン動作
                document.getElementById(`${uniqueId}-close`).onclick = () => {
                    box.remove();
                };
            },
            args: [{ idSuffix, title, message }],
        });
    } catch (err) {
        console.log("何か失敗した...:", err.message);
    }
}

// 定期的にタブ数を監視
setInterval(checkTabs, CHECK_INTERVAL);
if (!globalThis.__TAB_WATCHER_INTERVAL__) {
    globalThis.__TAB_WATCHER_INTERVAL__ = setInterval(checkTabs, CHECK_INTERVAL);
}













