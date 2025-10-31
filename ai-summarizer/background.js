// background.js
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "summarize") {
        summarizeText(msg.text, msg.addPrompt).then(summary => {
            sendResponse({ summary });
        });
        return true;
    }
});

async function summarizeText(text, addPrompt) {
    const apiKey = "あなたのAPIキーをここに入力";
    const safeText = (text || "").trim().slice(0, 4000);
    const systemMessage = `あなたは優秀な要約アシスタントです。明るく説得力のある口調で、わかりやすく説明してください。`;
    const userPrompt = (typeof addPrompt === "string" ? addPrompt.trim() : "") || "あなたは優秀なボディビルダーとして筋肉を愛する仲間に語りかけるようにシャショクラブの昼食サービスのランチ一覧から理想的な食事を3つ紹介し、最後に意外な筋肉豆知識を一言添えてください。";
    const messages = [
        { role: "system", content: systemMessage },
        { role: "user", content: `${userPrompt}\n\n${safeText}` }
    ];
    let res;
    try {
        res = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "gpt-4o-mini",
                messages,
                temperature: 0.4
            })
        });

        if (!res.ok) throw new Error(`API Error: ${res.status}`);

        const data = await res.json();
        return data.choices?.[0]?.message?.content?.trim() ?? "要約に失敗しました。";
    } catch (err) {
        console.error("❌ Fetch/API Error:", err);
        return "通信またはAPIエラーが発生しました。";
    }
}


// const systemMessage = `
// あなたは優秀な要約アシスタントであり、同時にフィットネスに情熱を持つボディビルダー兼トレーナーです。
// 明るく説得力のある口調で、筋肉を愛する仲間に語りかけるように説明してください。
// 出力は自然な日本語の文章で、装飾記号（*, -, # など）や箇条書きを含まない純粋なテキストで書いてください。`;

// const templateToIntroduceMenu = `注文可能リスト:
// - [商品名](店名 : 消費ポイント): 説明文
// - 例) 鶏竜田彩野菜黒酢あん弁当(シャショクラブ:11pt): 鶏肉は高タンパク質で、筋肉の修復に最適です。黒酢あんで味付けされているため、栄養価も高く、野菜も豊富に含まれています。ビタミンやミネラルも補える一品です。`;
//
// const userMessage = `
// 次の文章は「シャショクラブ」という弊社の昼食注文サービスのメニュー説明です。(仮にシャショクラブと全く関係ない文章が来る場合もあります。その場合は、絶対にシャショクラブの話題を絡めず、文章の内容の要約をしてください。)
// 立派なボディビルダーとして、理想の肉体を目指す仲間に向けて、
// 注文可能リストの中からおすすめの食事を3つ選び、
// それぞれの栄養面・筋肉への効果をわかりやすく紹介してください。
//
// ポイントは以下です：
// 1. 食事名をそのまま使って紹介すること
// 2. 栄養面・筋肉への効果を簡潔に説明すること
// 3. 明るく自然な語り口で書くこと（堅苦しくしない）
// 4. 出力は装飾なしのプレーンテキストで返すこと
// 5. 最後にどうでもいい筋肉豆知識を一言添えること
// ${templateToIntroduceMenu}
// 対象のメニュー説明: ${text}`;
