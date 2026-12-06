// =========================================================================
// 1. I18N DICTIONARY (繁中書面語 / 日本語) — 5-Step Streamlined Oshi Review
// =========================================================================
const I18N = {
  zh: {
    hdrTitle: '推し活年度回顧訪談',
    hdrSubtitle: '回答 5 個小問題，製作專屬 9:16 追星回顧 Story',
    introHeading: '2026 快要過去了，\n不如一起回顧你今年的推し活？',
    introDesc: '5 個小問題，\n讓我們為你將今年的追星故事化成圖片，\n逐頁回播。',
    btnStartInterview: '開始回顧 →',
    btnQuickPlay: '▶ 播放',
    stepCounter: (cur, total) => `第 ${cur} 題 / 共 ${total} 題`,
    btnStepPrev: '← 上一題',
    btnStepNext: '下一題 →',
    btnSkipStep: '略過此題',
    btnSkipAndPlay: '略過並播放',
    skippedTitle: '已略過這一題',
    skippedDesc: '這一頁不會出現在最終的 Story 裡，隨時可以重新加入。',
    btnEnableStep: '＋ 重新加入這一題',
    tagOptional: '可略過',
    jumps: [
      ['cover', 'Q1 認識你'],
      ['travel', 'Q2 軌跡'],
      ['topOshi', 'Q3 最愛'],
      ['newOshi', 'Q4 新發現'],
      ['photo', 'Q5 年度回憶']
    ],
    bottomPrivacy: '所有資料和照片皆於本地處理，不會上傳至網路',
    btnLaunch: '▶ 準備好了，開始播放！',
    btnBack: '← 修改',
    lblStyleBtn: '風格與應援色',
    lblStyleBtnShort: '風格',
    lblSwitchStyle: '切換視覺風格',
    themes: { pop: '撞色波普', y2k: 'Y2K 霓虹', editorial: '日系清透' },
    lblOshiColor: '本命應援色',
    lblCustomColor: '自訂',
    splashHeadline: (name) => `${name || '你'} 的年度推し活，準備揭曉！`,
    btnSkipSplash: '略過過場 →',
    btnPause: '❚❚',
    btnResume: '▶',
    btnReplayShort: '↻',
    btnReplay: '↻ 重播',
    btnDownloadOne: '下載此頁',
    btnShareSlide: '↗ 分享此頁',
    holdPaused: '已按住暫停',
    statusHint: '點擊左右切換・長按暫停・右上可換風格與本命色',
    statusDone: '✨ 播放完畢！點擊右上「風格」微調，再下載或分享給朋友',
    statusExportOne: (i) => `已下載第 ${i} 頁（1080×1920 PNG）！`,
    statusSharing: '正在準備分享圖片...',
    statusShared: '✨ 已開啟分享選單！',
    statusShareFallback: '目前瀏覽器不支援直接分享，可長按圖片儲存或點擊下載',
    shareModalTitle: '儲存或分享此頁 Story',
    shareModalHint: '手機可長按圖片儲存至相簿再分享至 IG Story／X／WhatsApp',
    shareModalCopy: '複製分享文案',
    shareModalCopied: '✓ 已複製文案！',
    shareModalDownload: '直接下載 PNG',
    shareModalClose: '關閉',
    shareText: (y, url) => url
      ? `我的 ${y} 推し活年度回顧！一起來玩吧 ✨\n${url}\n#OshiWrapUp${y} #推し活`
      : `我的 ${y} 推し活年度回顧！一起來玩吧 ✨\n#OshiWrapUp${y} #推し活`,
    // Form Questions (5 streamlined steps)
    q1Title: '我們應該怎麼稱呼你？',
    q1Name: '你的暱稱（會出現在封面與結尾簽名）',
    q1NamePh: '例如：Kiki',
    q2Title: '今年追星的軌跡',
    q2Prompt: '今年有親自遠征或去現場見推嗎？',
    q2Yes: '✨ 有去現場！',
    q2No: '今年線上應援',
    q2NoHint: '跨越螢幕的陪伴同樣滿分！這頁不會出現在最終 Story 裡（隨時可改選「有去現場」）。',
    q2Places: '今年去過的地方／場館與次數',
    q2AddPlace: '+ 新增地點',
    q2PlacePh: '輸入城市或場館（如：東京巨蛋）',
    q2Unit: '次',
    q3Title: '今年最愛：誰佔據了你心裡的第一位？',
    q3Photo: '選一張今年最令你心動的照片',
    q3Name: '你今年最愛的是誰？',
    q3NamePh: '填寫本命名字',
    q3Group: '來自哪個團體／作品？（選填）',
    q3GroupPh: '例如：主唱擔當',
    q3Quote: '如果可以對他說一句話，你最想說什麼？（選填）',
    q3QuotePh: '寫下你今年最想傳達的心底話（可留空）...',
    q4Title: '今年有推し新發現嗎？',
    q4Yes: '✨ 有新發現！',
    q4No: '今年沒有',
    q4NoHint: '今年專一守護本命，這頁不會出現在最終 Story 裡（隨時可改選「有新發現」）。',
    q4Photo: '放一張讓你對他心動的照片',
    q4Name: '今年新發現的是誰？',
    q4NamePh: '新推名字',
    q4Reason: '是在哪一瞬間被圈粉／突然心動的？（選填）',
    q4ReasonPh: '分享一下你發現他的那一刻（可留空）...',
    q5Title: '今年最難忘的追星瞬間與年度神圖？',
    q5On: '放入年度回憶',
    q5Off: '略過此題',
    q5Photo: '上傳你心目中的今年年度神圖',
    q5Caption: '回憶與心情（選填）',
    q5CaptionPh: '寫下這張照片的意義、難忘飯撒或當時的心情...',
    // Photo Uploader & Cropper
    photoHintDemo: '可從相簿選擇照片（暫時不上傳也能先用示範圖播放）',
    btnAdjust: '調整構圖',
    btnPickPhoto: '從相簿選擇',
    btnChangePhoto: '更換照片',
    cropTitles: {
      topOshi: '調整構圖｜Q3 今年最愛',
      newOshi: '調整構圖｜Q4 推し新發現',
      photo: '調整構圖｜Q5 年度神圖'
    },
    fitAuto: '自動橫直換框（推薦）',
    fitContain: '完整顯示（毛玻璃底）',
    lblZoom: '縮放',
    btnFocusTop: '人像偏上（防切頭）',
    btnFocusCenter: '置中對齊',
    btnFocusReset: '重設縮放',
    lblSyncTitle: '總結卡同步對焦預覽',
    lblSyncDesc: '最後一頁總結卡會沿用同一個焦點，確保縮圖不會切頭或跑位。',
    btnCancel: '取消',
    btnApply: '✓ 套用構圖',
    dragHintCover: '拖曳移動焦點 · 縮放微調',
    dragHintContain: '已完整顯示原圖（無裁切）',
    orientNames: { land: '橫圖', port: '直圖', sq: '正方圖' },
    orientPhotoDesc: {
      contain: '完整顯示毛玻璃底',
      land: '自動切換電影寬銀幕框',
      port: '自動切換畫報直框',
      sq: '自動切換拍立得方框'
    },
    orientPortraitDesc: (pct) => `焦點對齊 (${pct}%)`,
    // Canvas Cards
    cCoverTitle: (name) => `${name || '我'} 的年度追星回顧`,
    cCoverStat1: '今年遠征',
    cCoverStat2: '足跡地點',
    cCoverNoTravelTag: 'OSHI MEMORIES',
    cCoverNoTravelText: '每一份喜歡，都值得被好好收藏',
    cCoverPlaceUnit: '處',
    cCoverSwipe: '接下來，一起揭開你的年度追星軌跡 →',
    cTravelPill: '遠征與現場足跡',
    cTravelLead: '今年為了見你，我一共遠征了',
    cTravelUnit: '次',
    cTravelSub: (places) => `解鎖 ${places} 個追星地點・奔赴每一個閃亮舞台`,
    cTravelTopTitle: 'TOP 今年最常去的追星地方',
    cTravelEmpty: '今年主攻線上陪伴與居家應援，跨越距離全心支持！',
    cTravelZeroBadge: '✦ 線上應援模式 ✦',
    cTravelZeroTitle: '距離從不是問題，\n心一直都在現場！',
    cTravelZeroDesc: '今年透過螢幕、直播與每一次打氣，\n把滿滿的愛跨越距離傳遞給最愛的推。',
    cTopPill: '今年最愛',
    cTopLead: '今年佔據你心裡第一位的是…',
    cTopBadge: '★ 今年最愛',
    cTopFallback: '我的最愛',
    cNewPill: 'PLOT TWIST · NEW DISCOVERY',
    cNewTitle: '今年新發現',
    cPhotoPill: 'PHOTO OF THE YEAR',
    cPhotoTitle: '年度神圖',
    cBlessingLead: (y) => `給 ${Number(y) + 1} 年的你`,
    cSummaryTitle: (name) => `${name || '我'} 的年度推活總結`,
    cSumTopOshi: '今年最愛',
    cSumNewOshi: '今年新發現',
    cSumTrips: '今年遠征總計',
    cSumTripsVal: (tr) => `${tr} 次遠征`,
    cSumPlaces: '最常去追星地方 TOP 3',
    cSumOnlineLabel: '今年應援方式',
    cSumOnlineVal: '線上全力應援',
    cSumOnlineHeartLabel: '應援熱度',
    cSumOnlineHeartVal: '心意滿分 ✦',
    cSumOnlineTitle: '今年追星軌跡',
    cDemoTop: 'DEMO PHOTO · 返回訪談可換成你的本命照片',
    cDemoNew: 'DEMO PHOTO · 返回訪談可換成新推照片',
    subPresetsLive: [
      '這一年的每一次出發與手燈，\n都是寫給你的情書。',
      '荷包雖然瘦了一點，\n但心靈富足了一萬倍！',
      '跨越幾千公里的距離，\n只為親眼見你閃閃發光。',
      '多謝你，\n伴我惶恐歲月中飄蕩',
      '每一場尖叫、每一滴眼淚，\n都是今年最值得珍藏的回憶。',
      '場燈暗下來的那一秒，\n所有辛苦都瞬間變得好值得。'
    ],
    subPresetsOnline: [
      '距離從來不是問題，\n今年的每一次應援都是寫給你的情書。',
      '多謝你，\n伴我惶恐歲月中飄蕩',
      '隔著螢幕也能感受你的光芒，\n今年依然被你治癒了一整年。'
    ],
    topOshiQuotes: [
      '謝謝你在這一年裡，一直帶給我滿滿的力量與快樂。',
      '能夠在今年遇見閃閃發光的你，真的太幸福了！',
      '無論接下來走到哪裡，我也會一直為你應援。',
      '謝謝你一直這麼努力，你就是我今年最珍貴的寶藏。',
      '新的一年也請健健康康、繼續閃耀吧！'
    ],
    blessings: [
      '願你新的一年抽票必中、場場神席，與推一起閃閃發光！',
      '願你明年的每一趟出發，都換來最近距離的心動與飯撒！',
      '願你的推健健康康閃耀舞台，而你永遠有時間與運氣奔赴現場！',
      '願明年搶票手速拉滿、原價順利入場，把每個舞台收進眼底！',
      '願新的一年荷包充實、假期剛好，想見的現場都能如願相見！',
      '願你繼續被熱愛治癒，每一次舉起手燈都無比幸福！',
      '願明年每一張車票與機票，都通往讓你心跳加速的閃耀現場！',
      '願你與本命都在更好的地方閃閃發光，2027 繼續快樂追星！'
    ]
  },
  ja: {
    hdrTitle: '推し活 振り返り',
    hdrSubtitle: '5問に答えて9:16ストーリー作成',
    introHeading: '2026年ももうすぐ終わり。\n今年の推し活、一緒に振り返ろう！',
    introDesc: '5つの質問に答えるだけで、\n今年の推し活をストーリー画像に。',
    btnStartInterview: '振り返りを始める →',
    btnQuickPlay: '▶ 再生',
    stepCounter: (cur, total) => `Q${cur} / ${total}`,
    btnStepPrev: '← 前へ',
    btnStepNext: '次へ →',
    btnSkipStep: 'スキップ',
    btnSkipAndPlay: 'スキップして再生',
    skippedTitle: 'この質問はスキップ中',
    skippedDesc: 'このページは最終ストーリーから省略されます（変更可）。',
    btnEnableStep: '＋ この質問を含める',
    tagOptional: 'スキップ可',
    jumps: [
      ['cover', 'Q1 基本'],
      ['travel', 'Q2 軌跡'],
      ['topOshi', 'Q3 最推し'],
      ['newOshi', 'Q4 新発見'],
      ['photo', 'Q5 今年の1枚']
    ],
    bottomPrivacy: '入力内容・写真は端末内のみ処理（外部送信なし）',
    btnLaunch: '▶ 振り返りを再生！',
    btnBack: '← 戻る',
    lblStyleBtn: 'デザイン＆推し色',
    lblStyleBtnShort: 'スタイル',
    lblSwitchStyle: 'デザイン',
    themes: { pop: 'ポップウェーブ', y2k: 'Y2K ネオン', editorial: '雑誌風クリア' },
    lblOshiColor: '推し色',
    lblCustomColor: '自由色',
    splashHeadline: (name) => `${name || 'あなた'}の2026年推し活、開封！`,
    btnSkipSplash: 'スキップ →',
    btnPause: '❚❚',
    btnResume: '▶',
    btnReplayShort: '↻',
    btnReplay: '↻ 最初から',
    btnDownloadOne: 'この1枚保存',
    btnShareSlide: '↗ シェア',
    holdPaused: '長押しで一時停止中',
    statusHint: '左右タップで移動・長押しで一時停止',
    statusDone: '✨ 再生完了！「スタイル」で調整して保存・シェア',
    statusExportOne: (i) => `${i}枚目を保存しました（1080×1920 PNG）`,
    statusSharing: 'シェア用画像を準備中...',
    statusShared: '✨ シェアメニューを開きました！',
    statusShareFallback: '長押しで画像保存、または下のボタンから保存できます',
    shareModalTitle: 'この1枚を保存・シェア',
    shareModalHint: '画像を長押しで写真に保存し、SNSへシェアできます',
    shareModalCopy: '投稿文をコピー',
    shareModalCopied: '✓ コピーしました！',
    shareModalDownload: 'PNGを保存',
    shareModalClose: '閉じる',
    shareText: (y, url) => url
      ? `私の${y}年推し活振り返り！一緒に遊ぼう ✨\n${url}\n#OshiWrapUp${y} #推し活`
      : `私の${y}年推し活振り返り！一緒に遊ぼう ✨\n#OshiWrapUp${y} #推し活`,
    // Form Questions (5 streamlined steps)
    q1Title: 'あなたの呼び方を教えて！',
    q1Name: 'ニックネーム（表紙・まとめに表示）',
    q1NamePh: '例：みく ✦',
    q2Title: '今年の推し活の軌跡',
    q2Prompt: '今年、遠征や現場に行きましたか？',
    q2Yes: '✨ 現場に行った！',
    q2No: '今年はおうち応援',
    q2NoHint: '画面越しの応援も愛たっぷり！このページは省略されます（変更可）。',
    q2Places: '通った場所・会場と回数',
    q2AddPlace: '+ 場所を追加',
    q2PlacePh: 'エリアや会場名（例：東京ドーム）',
    q2Unit: '回',
    q3Title: '今年の最推しは誰？',
    q3Photo: '今年一番ときめいた写真',
    q3Name: '最推しの名前',
    q3NamePh: '推しの名前',
    q3Group: 'グループ・作品など（任意）',
    q3GroupPh: '例：メインボーカル',
    q3Quote: '推しへ一言（任意）',
    q3QuotePh: '伝えたい気持ちを入力（空欄OK）...',
    q4Title: '今年、新しく見つけた推しは？',
    q4Yes: '✨ 新発見あり！',
    q4No: '今年はなし',
    q4NoHint: '今年は最推し一途！このページは省略されます（変更可）。',
    q4Photo: '新しく心を奪われた写真',
    q4Name: '新推しの名前',
    q4NamePh: '新推しの名前',
    q4Reason: '好きになったきっかけ（任意）',
    q4ReasonPh: '出会いの瞬間を入力（空欄OK）...',
    q5Title: '今年の神ショットは？',
    q5On: '今年の1枚を載せる',
    q5Off: 'スキップ',
    q5Photo: '今年一番のお気に入り写真',
    q5Caption: '思い出や気持ち（任意）',
    q5CaptionPh: '忘れられないファンサや当時の気持ちを一言...',
    // Photo Uploader & Cropper
    photoHintDemo: '写真を選択（未選択でもデモ画像で再生OK）',
    btnAdjust: '位置・拡大調整',
    btnPickPhoto: '写真を選ぶ',
    btnChangePhoto: '写真を変更',
    cropTitles: {
      topOshi: '構図調整｜Q3 今年の最推し',
      newOshi: '構図調整｜Q4 新発見の推し',
      photo: '構図調整｜Q5 今年の1枚'
    },
    fitAuto: '縦横に合わせて自動枠切替（推奨）',
    fitContain: '全体を表示（ぼかし背景）',
    lblZoom: '拡大',
    btnFocusTop: '顔優先（上寄せ）',
    btnFocusCenter: '中央揃え',
    btnFocusReset: 'リセット',
    lblSyncTitle: 'まとめカード連動プレビュー',
    lblSyncDesc: 'まとめカードも同じ位置で切り抜かれます。',
    btnCancel: 'キャンセル',
    btnApply: '✓ 構図を決定',
    dragHintCover: 'ドラッグで位置調整・スライダーで拡大',
    dragHintContain: '写真全体を切り抜きなしで表示中',
    orientNames: { land: '横写真', port: '縦写真', sq: '正方形' },
    orientPhotoDesc: {
      contain: '全体表示（ぼかし背景）',
      land: 'シネマ横枠に自動切替',
      port: '縦ポスター枠に自動切替',
      sq: 'チェキ風正方形枠に自動切替'
    },
    orientPortraitDesc: (pct) => `位置調整済 (${pct}%)`,
    // Canvas Cards
    cCoverTitle: (name) => `${name || '私'}の推し活振り返り`,
    cCoverStat1: '今年の遠征',
    cCoverStat2: '訪れた場所',
    cCoverNoTravelTag: 'OSHI MEMORIES',
    cCoverNoTravelText: 'すべての「好き」が、かけがえのない宝物',
    cCoverPlaceUnit: '箇所',
    cCoverSwipe: 'さあ、今年の推し活の軌跡をめくろう →',
    cTravelPill: '遠征＆現場記録',
    cTravelLead: '今年の遠征・現場回数',
    cTravelUnit: '回',
    cTravelSub: (places) => `${places}箇所を巡り、愛で駆け抜けた1年`,
    cTravelTopTitle: 'TOP よく通った場所・会場',
    cTravelEmpty: '今年はおうち推し活＆配信で全力応援した1年！',
    cTravelZeroBadge: '✦ おうち応援モード ✦',
    cTravelZeroTitle: '距離なんて関係ない、\n心はいつも現場に！',
    cTravelZeroDesc: '画面越しでも配信でも、\n変わらない愛を全力で届け続けた1年。',
    cTopPill: '今年の最推し',
    cTopLead: '今年一番、心を占めたのは…',
    cTopBadge: '★ 最推し',
    cTopFallback: '私の最推し',
    cNewPill: 'PLOT TWIST · NEW DISCOVERY',
    cNewTitle: '今年の新発見',
    cPhotoPill: 'PHOTO OF THE YEAR',
    cPhotoTitle: '今年の神ショット',
    cBlessingLead: (y) => `${Number(y) + 1} 年のあなたへ`,
    cSummaryTitle: (name) => `${name || '私'}の推し活まとめ`,
    cSumTopOshi: '今年の最推し',
    cSumNewOshi: '今年の新発見',
    cSumTrips: '今年の遠征合計',
    cSumTripsVal: (tr) => `全 ${tr} 回遠征`,
    cSumPlaces: 'よく通った場所 TOP 3',
    cSumOnlineLabel: '今年の応援スタイル',
    cSumOnlineVal: 'おうち全力応援',
    cSumOnlineHeartLabel: '推しへの愛',
    cSumOnlineHeartVal: '愛は満点 ✦',
    cSumOnlineTitle: '今年の推し活スタイル',
    cDemoTop: 'DEMO PHOTO · 入力画面から推し写真に変更できます',
    cDemoNew: 'DEMO PHOTO · 入力画面から新推しの写真に変更できます',
    subPresetsLive: [
      '今年の遠征もペンライトも、\n全部推しへのラブレター。',
      'お財布は少し軽くなったけど、\n心は一万倍満たされた一年！',
      'どれほど遠くても、\nステージで輝くあなたに会いに行った一年。',
      'ありがとう、\nどんな日々も、そばで照らしてくれて。',
      '泣いて笑って叫んだすべての現場が、\n今年一番の宝物。',
      '客電が落ちるあの瞬間があるから、\nまた次の現場まで生きていける。'
    ],
    subPresetsOnline: [
      '距離なんて関係ない、\n今年の応援すべてが推しへのラブレター。',
      'ありがとう、\nどんな日々も、そばで照らしてくれて。',
      '画面越しでも伝わる輝きに、\n今年もずっと癒やされた一年。'
    ],
    topOshiQuotes: [
      'この一年、たくさんのパワーと笑顔をくれてありがとう。',
      '今年キラキラ輝くあなたに出会えて、本当に幸せでした！',
      'これからどこへ進んでも、ずっと応援し続けるよ。',
      'いつも全力で頑張ってくれてありがとう、今年一番の宝物です。',
      '新しい一年も健康で、あなたらしく輝き続けてね！'
    ],
    blessings: [
      '2027年も全公演当選＆神席祈願！推しと最高の景色が見られますように。',
      '2027年のすべての遠征が、忘れられないファンサと笑顔で満たされますように！',
      '推しが健康で輝き続け、あなたも全力で現場を楽しめる1年になりますように！',
      '2027年はチケ運最強！良席で推しの輝きを間近で浴びられますように。',
      '2027年も推し活貯金とお休みに恵まれて、会いたい現場全部叶いますように！',
      '新しい1年も「好き」の気持ちがいっぱい届いて、ペンライトが輝く毎日になりますように！',
      '来年のすべての移動とチケットが、胸の高鳴る最高のステージに繋がりますように！',
      '推しもあなたも笑顔あふれる2027年になりますように。来年も楽しく推し活しよう！'
    ]
  }
};

const DEMO_PRESETS = {
  zh: [
    {
      year: '2026',
      userName: 'Kiki ✦',
      theme: 'pop',
      color: '#FF3B7F',
      cities: [
        { name: '東京 Tokyo', count: 4 },
        { name: '大阪 Osaka', count: 3 },
        { name: '首爾 Seoul', count: 2 },
        { name: '台北 Taipei', count: 1 }
      ],
      topOshiName: 'HOSHINO REN',
      topOshiGroup: 'STELLAR // 主唱擔當',
      topOshiQuote: '每次場燈暗下來、聽到你第一句清唱，所有遠征趕車的疲勞都會瞬間消失。',
      newOshiName: 'MINATO KAI',
      newOshiReason: '原本只是陪朋友去看拼盤，結果被他一首 Solo 舞台直拍徹底擊中，當晚就下單買了全套立牌！',
      photoCaption: '滿場應援色手燈海亮起的那一刻，他朝我這邊指著點頭比心，覺得今年全都值得了。'
    },
    {
      year: '2026',
      userName: '阿晴',
      theme: 'y2k',
      color: '#06B6D4',
      cities: [
        { name: '台北小巨蛋', count: 4 },
        { name: '大阪 京瓷巨蛋', count: 3 },
        { name: '東京巨蛋', count: 2 }
      ],
      topOshiName: '蒼井 悠真',
      topOshiGroup: 'MIDNIGHT PULSE',
      topOshiQuote: '今年最開心的事，就是終於在不同城市的現場都親眼見到你閃閃發光。',
      newOshiName: 'HARU',
      newOshiReason: '看完綜藝片段笑到停不下來，不小心入坑變雙推，荷包正式宣告陣亡。',
      photoCaption: '全場大合唱《Starlight Encore》安可的那刻起滿雞皮疙瘩，散場還緊握著彩帶捨不得走。'
    }
  ],
  ja: [
    {
      year: '2026',
      userName: 'みく ✦',
      theme: 'pop',
      color: '#FF3B7F',
      cities: [
        { name: '東京ドーム', count: 4 },
        { name: '大阪・京セラ', count: 3 },
        { name: '横浜・ぴあアリ', count: 3 },
        { name: '名古屋', count: 2 }
      ],
      topOshiName: '星野 レン',
      topOshiGroup: 'STELLAR // メインボーカル',
      topOshiQuote: '客電が落ちて第一声を聴いた瞬間、夜行バスも新幹線の疲れもぜんぶ吹き飛んだよ。',
      newOshiName: '湊 カイ',
      newOshiReason: '友達の付き添いで行ったフェスでソロダンスに撃ち抜かれて、帰りの新幹線でアクスタ全種ポチりました！',
      photoCaption: '会場じゅうが推しカラーのペンライトに染まって、うちわに気づいて指ハートしてくれた一生の宝物。'
    },
    {
      year: '2026',
      userName: 'はるか',
      theme: 'editorial',
      color: '#2563EB',
      cities: [
        { name: '東京・武道館', count: 4 },
        { name: '大阪・城ホ', count: 3 },
        { name: '福岡 PayPay', count: 2 }
      ],
      topOshiName: '蒼井 悠真',
      topOshiGroup: 'MIDNIGHT PULSE',
      topOshiQuote: '今年もいろんな会場でキラキラ輝く姿を見せてくれて本当にありがとう！',
      newOshiName: 'HARU',
      newOshiReason: 'YouTubeのバラエティ企画で笑いすぎて気づいたらファンクラブ入会してた。',
      photoCaption: '『Starlight Encore』を会場全員で大合唱して鳥肌が止まらなかった、終演後の銀テープと1枚。'
    }
  ]
};

const OSHI_COLORS = [
  { name: 'Pink', hex: '#FF3B7F' },
  { name: 'Blue', hex: '#2563EB' },
  { name: 'Red', hex: '#E11D48' },
  { name: 'Yellow', hex: '#F59E0B' },
  { name: 'Green', hex: '#10B981' },
  { name: 'Mint', hex: '#06B6D4' },
  { name: 'Violet', hex: '#8B5CF6' },
  { name: 'Orange', hex: '#F97316' }
];

const SLIDE_DEFS = [
  { id: 'cover',    optional: false },
  { id: 'travel',   optional: true },
  { id: 'topOshi',  optional: false },
  { id: 'newOshi',  optional: true },
  { id: 'photo',    optional: true },
  { id: 'blessing', optional: false },
  { id: 'summary',  optional: false }
];

function t(key) {
  return I18N[state.lang][key];
}

function pickRandomSubtitle(lang = state.lang, exclude = '', isLive = null) {
  const useLive = isLive === null ? getTotalTrips() > 0 : !!isLive;
  const presets = useLive ? I18N[lang].subPresetsLive : I18N[lang].subPresetsOnline;
  const pool = presets.filter(s => s !== exclude);
  return pool[Math.floor(Math.random() * pool.length)] || presets[0];
}

function pickRandomTopOshiQuote(lang = state.lang, exclude = '') {
  const presets = I18N[lang].topOshiQuotes;
  const pool = presets.filter(s => s !== exclude);
  return pool[Math.floor(Math.random() * pool.length)] || presets[0];
}

function pickRandomBlessing(lang = state.lang, exclude = '') {
  const presets = I18N[lang].blessings;
  const pool = presets.filter(s => s !== exclude);
  return pool[Math.floor(Math.random() * pool.length)] || presets[0];
}

function getValidCities() {
  return (state.cities || []).filter(c => c.name && c.name.trim());
}

function getTotalTrips() {
  if (!state.enabled.travel) return 0;
  return getValidCities().reduce((sum, c) => sum + Math.max(0, Number(c.count) || 0), 0);
}

function detectDefaultLang() {
  try {
    const params = new URLSearchParams(window.location.search || '');
    const qLang = (params.get('lang') || '').toLowerCase();
    if (qLang === 'zh' || qLang === 'ja') return qLang;
  } catch (_) {}

  try {
    const list = (Array.isArray(navigator.languages) && navigator.languages.length > 0)
      ? navigator.languages
      : [navigator.language || ''];
    const normalized = list.map(l => String(l || '').toLowerCase()).filter(Boolean);
    if (normalized[0] && normalized[0].startsWith('ja')) return 'ja';
    if (normalized.some(l => l.startsWith('zh'))) return 'zh';
  } catch (_) {}

  return 'ja';
}

let demoIdx = 0;
const userEditedFields = new Set();
const initialLang = detectDefaultLang();

const state = {
  lang: initialLang,
  ...structuredClone(DEMO_PRESETS[initialLang][0]),
  cities: [{ name: '', count: 1 }],
  coverSubtitle: I18N[initialLang].subPresetsOnline[Math.floor(Math.random() * I18N[initialLang].subPresetsOnline.length)],
  fallbackTopOshiQuote: I18N[initialLang].topOshiQuotes[Math.floor(Math.random() * I18N[initialLang].topOshiQuotes.length)],
  blessing: I18N[initialLang].blessings[Math.floor(Math.random() * I18N[initialLang].blessings.length)],
  travelChoice: null,  // null = not yet chosen, 'yes' = went to live/travel, 'no' = online support
  newOshiChoice: null, // null = not yet chosen, 'yes' = has new oshi, 'no' = no new oshi
  enabled: {
    cover: true,
    travel: false,
    topOshi: true,
    newOshi: false,
    photo: true,
    blessing: true,
    summary: true
  },
  activeSlideId: 'cover',
  images: { topOshi: null, newOshi: null, photo: null },
  imageMeta: {
    topOshi: { fx: 0.5, fy: 0.28, zoom: 1, fit: 'cover' },
    newOshi: { fx: 0.5, fy: 0.28, zoom: 1, fit: 'cover' },
    photo:   { fx: 0.5, fy: 0.5,  zoom: 1, fit: 'auto'  }
  },
  demoImages: {}
};

// Playback engine state
const SLIDE_DURATION_MS = 4800;
const ENTRANCE_MS = 950;
let isPlaying = false;
let isHeldPaused = false;
let isFinished = false;
let slideElapsedMs = 0;
let lastFrameTs = null;
let rafId = null;
