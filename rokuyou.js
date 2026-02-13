// 旧暦の月と日を求める（簡易版）
// Based on https://koyomi.vis.ne.jp/sub/rekihou.htm
// This is a simplified calculation and may not be perfectly accurate.
function getKyuureki(year, month, day) {
    const date = new Date(year, month - 1, day);
    // 簡易計算のため、ここでは新暦の日付をそのまま旧暦と見なすことが多いですが、
    // 正確な計算は非常に複雑です。
    // 今回は、六曜の計算に必要な月のオフセットを求めるため、新暦の月をそのまま使います。
    // A more accurate calculation would involve complex astronomical data.
    // For this simplified Rokuyou calculation, we primarily need the month.
    return { month: month, day: day };
}

// 六曜を計算する関数
function getRokuyou(year, month, day) {
    const kyuureki = getKyuureki(year, month, day);
    const kyuurekiMonth = kyuureki.month;
    const kyuurekiDay = kyuureki.day;

    const rokuyouNames = ["大安", "赤口", "先勝", "友引", "先負", "仏滅"];
    
    // 旧暦の月と日の合計でインデックスを計算
    const index = (kyuurekiMonth + kyuurekiDay) % 6;

    // ただし、これでは不正確なため、広く使われている簡易計算式（月の朔日の六曜から計算）を採用します。
    // (旧暦月 + 旧暦日) % 6 は不正確
    // 朔日の六曜は「先勝→友引→先負→仏滅→大安→赤口」の順
    // 1月・7月：先勝
    // 2月・8月：友引
    // 3月・9月：先負
    // 4月・10月：仏滅
    // 5月・11月：大安
    // 6月・12月：赤口
    
    const monthOffsets = [0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5]; // 0:先勝, 1:友引, ...
    const sakujitsuRokuyouIndex = monthOffsets[month - 1]; // month is 1-based

    // (朔日の六曜 + 日にち - 1) % 6
    // The index in rokuyouNames is different from the calculation order.
    // 先勝(2), 友引(3), 先負(4), 仏滅(5), 大安(0), 赤口(1)
    const calculationOrder = ["先勝", "友引", "先負", "仏滅", "大安", "赤口"];
    const resultIndex = (sakujitsuRokuyouIndex + day - 1) % 6;

    return calculationOrder[resultIndex];
}
