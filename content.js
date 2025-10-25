const API_URL = "https://open.er-api.com/v6/latest/CNY";

let cachedRate = null;

async function getRate() {
  if (cachedRate) return cachedRate; // 用快取避免重複請求

  try {
    const res = await fetch(API_URL);
    const data = await res.json();

    if (data.result === "success" && data.rates && data.rates.TWD) {
      cachedRate = data.rates.TWD;
      console.log("匯率取得成功：1 CNY = " + cachedRate + " TWD");
      return cachedRate;
    } else {
      console.error("無法取得匯率資料：", data);
      return null;
    }
  } catch (err) {
    console.error("取得匯率時發生錯誤：", err);
    return null;
  }
}

async function convertPrices() {
  const rate = await getRate();
  if (!rate) return;

  const priceElements = document.querySelectorAll('.c_Red, .f_Strong');
  priceElements.forEach(el => {
    const text = el.textContent;
    const match = text.match(/(\d+(\.\d+)?)/);
    if (match) {
      const cny = parseFloat(match[1]);
      const twd = (cny * rate).toFixed(2);

      // 避免重複插入
      if (!el.querySelector('.twd-price')) {
        const twdSpan = document.createElement('span');
        twdSpan.textContent = `（約 NT$${twd}）`;
        twdSpan.className = 'twd-price';
        twdSpan.style.color = '#4CAF50';
        twdSpan.style.fontSize = '12px';
        twdSpan.style.marginLeft = '4px';
        el.appendChild(twdSpan);
      }
    }
  });
}

// 監控頁面變化的函數
function observePageChanges() {
  const targetNode = document.body;
  const observer = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      // 若有新增節點（例如翻頁載入新物品）
      if (mutation.addedNodes.length > 0) {
        convertPrices();
      }
    }
  });

  observer.observe(targetNode, { childList: true, subtree: true });
  console.log("已啟動頁面變化監控");
}

// 初始執行
window.addEventListener('load', () => {
  setTimeout(() => {
    convertPrices();
    observePageChanges();
  }, 2000);
});