// main.js - 出張手配システムの画面制御
//
// 呼び出すサーバー API は従来から変更なし:
//   GET weather?selectedCity=<都市>        ... 天気（JSON。current_observation を使用）
//   GET availability?date=M/d/yyyy        ... 200: 空きあり / 201: 空きなし / それ以外: エラー
(function () {
    'use strict';

    // ------------------------------------------------------------------
    // 天気の状態 -> アイコン（従来の weatherMap と同じ分類。windy は従来未使用だったため追加）
    // ------------------------------------------------------------------
    var weatherMap = {
        "sunny": ["Clear", "Sunny", "Unknown Precipitation", "Unknown"],
        "partlyCloudy": ["Partly Cloudy", "Patches of Fog", "Shallow Fog", "Partial Fog",
            "Light Fog", "Light Fog Patches", "Heavy Fog Patches"],
        "veryCloudy": ["Heavy Fog", "Scattered Clouds"],
        "overcast": ["Overcast", "Mostly Cloudy"],
        "cold":
            ["Snow",
                "Light Snow",
                "Light Snow Grains",
                "Light Ice Crystals",
                "Light Ice Pellets",
                "Light Hail",
                "Light Low Drifting Snow",
                "Light Blowing Snow",
                "Light Snow Showers",
                "Light Snow Blowing Snow Mist",
                "Light Ice Pellet Showers",
                "Light Hail Showers",
                "Light Small Hail Showers",
                "Light Thunderstorms and Snow",
                "Light Thunderstorms and Ice Pellets",
                "Light Thunderstorms with Hail",
                "Light Thunderstorms with Small Hail",
                "Light Freezing Drizzle",
                "Light Freezing Rain",
                "Light Freezing Fog",
                "Heavy Snow",
                "Heavy Snow Grains",
                "Heavy Ice Crystals",
                "Heavy Ice Pellets",
                "Heavy Hail",
                "Heavy Low Drifting Snow",
                "Heavy Blowing Snow",
                "Heavy Snow Showers",
                "Heavy Snow Blowing Snow Mist",
                "Heavy Ice Pellet Showers",
                "Heavy Hail Showers",
                "Heavy Small Hail Showers",
                "Heavy Thunderstorms and Snow",
                "Heavy Thunderstorms and Ice Pellets",
                "Heavy Thunderstorms with Hail",
                "Heavy Thunderstorms with Small Hail",
                "Heavy Freezing Drizzle",
                "Heavy Freezing Rain",
                "Heavy Freezing Fog",
                "Small Hail"],

        "rain":
            ["Rain",
                "Light Drizzle",
                "Light Rain",
                "Light Mist",
                "Light Haze",
                "Light Spray",
                "Light Rain Mist",
                "Light Rain Showers",
                "Light Thunderstorm",
                "Light Thunderstorms and Rain",
                "Heavy Drizzle",
                "Heavy Rain",
                "Heavy Mist",
                "Heavy Haze",
                "Heavy Spray",
                "Heavy Rain Mist",
                "Heavy Rain Showers",
                "Heavy Thunderstorm",
                "Heavy Thunderstorms and Rain",
                "Squalls"],

        "windy":
            ["Windy",
                "Heavy Smoke",
                "Heavy Volcanic Ash",
                "Heavy Widespread Dust",
                "Heavy Sand",
                "Heavy Dust Whirls",
                "Heavy Sandstorm",
                "Heavy Low Drifting Widespread Dust",
                "Heavy Low Drifting Sand",
                "Heavy Blowing Widespread Dust",
                "Heavy Blowing Sand",
                "Light Smoke",
                "Light Volcanic Ash",
                "Light Widespread Dust",
                "Light Sand",
                "Light Dust Whirls",
                "Light Sandstorm",
                "Light Low Drifting Widespread Dust",
                "Light Low Drifting Sand",
                "Light Blowing Widespread Dust",
                "Light Blowing Sand",
                "Funnel Cloud"]
    };

    var ICON_FILE = {
        partlyCloudy: "images/partly-cloudy.svg",
        veryCloudy: "images/very-cloudy.svg",
        overcast: "images/overcast.svg",
        cold: "images/cold.svg",
        rain: "images/rain.svg",
        windy: "images/windy.svg"
    };

    function iconFor(condition) {
        var keys = ["partlyCloudy", "veryCloudy", "overcast", "cold", "rain", "windy"];
        for (var i = 0; i < keys.length; i++) {
            if (weatherMap[keys[i]].indexOf(condition) > -1) {
                return ICON_FILE[keys[i]];
            }
        }
        return "images/sunny.svg";
    }

    // ------------------------------------------------------------------
    // 天気の状態名・風向の日本語化（未知の値は原文のまま表示する）
    // ------------------------------------------------------------------
    var CONDITION_EXACT = {
        "Clear": "晴れ", "Sunny": "晴れ", "Partly Cloudy": "一部曇り", "Mostly Cloudy": "おおむね曇り",
        "Overcast": "曇り", "Scattered Clouds": "雲が散在", "Patches of Fog": "所により霧",
        "Shallow Fog": "浅い霧", "Partial Fog": "部分的な霧", "Squalls": "スコール",
        "Funnel Cloud": "漏斗雲", "Windy": "強風", "Unknown Precipitation": "降水（種類不明）",
        "Unknown": "不明"
    };

    // 「Light」「Heavy」を除いた現象名
    var CONDITION_PHENOMENON = {
        "Snow": "雪", "Snow Grains": "雪あられ", "Ice Crystals": "氷晶", "Ice Pellets": "凍雨",
        "Hail": "ひょう", "Small Hail": "小さなひょう", "Low Drifting Snow": "低い地吹雪",
        "Blowing Snow": "地吹雪", "Snow Showers": "にわか雪", "Snow Blowing Snow Mist": "雪・地吹雪・もや",
        "Ice Pellet Showers": "にわか凍雨", "Hail Showers": "にわかひょう",
        "Small Hail Showers": "小さなひょうのにわか", "Thunderstorms and Snow": "雷を伴う雪",
        "Thunderstorms and Ice Pellets": "雷を伴う凍雨", "Thunderstorms with Hail": "雷を伴うひょう",
        "Thunderstorms with Small Hail": "雷を伴う小さなひょう", "Freezing Drizzle": "着氷性の霧雨",
        "Freezing Rain": "着氷性の雨", "Freezing Fog": "着氷性の霧", "Drizzle": "霧雨", "Rain": "雨",
        "Mist": "もや", "Haze": "煙霧", "Spray": "水しぶき", "Rain Mist": "雨ともや",
        "Rain Showers": "にわか雨", "Thunderstorm": "雷雨", "Thunderstorms and Rain": "雷を伴う雨",
        "Smoke": "煙", "Volcanic Ash": "火山灰", "Widespread Dust": "広範囲のちり", "Sand": "砂",
        "Dust Whirls": "じん旋風", "Sandstorm": "砂嵐", "Low Drifting Widespread Dust": "低いちりの吹き流れ",
        "Low Drifting Sand": "低い砂の吹き流れ", "Blowing Widespread Dust": "広範囲のちりの吹き上げ",
        "Blowing Sand": "砂の吹き上げ", "Fog": "霧", "Fog Patches": "所により霧"
    };

    function conditionToJa(text) {
        if (!text) { return "不明"; }
        if (CONDITION_EXACT.hasOwnProperty(text)) { return CONDITION_EXACT[text]; }
        if (CONDITION_PHENOMENON.hasOwnProperty(text)) { return CONDITION_PHENOMENON[text]; }
        var m = /^(Light|Heavy) (.+)$/.exec(text);
        if (m && CONDITION_PHENOMENON.hasOwnProperty(m[2])) {
            return (m[1] === "Light" ? "弱い" : "強い") + CONDITION_PHENOMENON[m[2]];
        }
        return text;
    }

    var WIND_DIR = {
        "N": "北", "NNE": "北北東", "NE": "北東", "ENE": "東北東", "E": "東", "ESE": "東南東",
        "SE": "南東", "SSE": "南南東", "S": "南", "SSW": "南南西", "SW": "南西", "WSW": "西南西",
        "W": "西", "WNW": "西北西", "NW": "北西", "NNW": "北北西",
        "North": "北", "South": "南", "East": "東", "West": "西", "Variable": "風向不定"
    };

    // ------------------------------------------------------------------
    // 小さなユーティリティ
    // ------------------------------------------------------------------
    function $(id) { return document.getElementById(id); }

    function setText(id, text) { $(id).textContent = text; }

    function num(value) {
        var n = parseFloat(value);
        return isNaN(n) ? null : n;
    }

    var WEEKDAYS_SHORT = ["日", "月", "火", "水", "木", "金", "土"];

    function formatJa(date) {
        return date.getFullYear() + "年" + (date.getMonth() + 1) + "月" + date.getDate() + "日（"
            + WEEKDAYS_SHORT[date.getDay()] + "）";
    }

    // availability API が受け取る形式（従来の toLocaleDateString("en-US") と同じ M/d/yyyy）
    function toApiDate(date) {
        return (date.getMonth() + 1) + "/" + date.getDate() + "/" + date.getFullYear();
    }

    function startOfDay(date) {
        return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    }

    // ------------------------------------------------------------------
    // 画面上部のメッセージ
    // ------------------------------------------------------------------
    var messageBox = $("message");

    function showMessage(kind, lines) {
        messageBox.className = "message message--" + kind;
        messageBox.textContent = "";
        if (typeof lines === "string") { lines = [lines]; }
        if (lines.length === 1) {
            messageBox.textContent = lines[0];
        } else {
            var ul = document.createElement("ul");
            for (var i = 0; i < lines.length; i++) {
                var li = document.createElement("li");
                li.textContent = lines[i];
                ul.appendChild(li);
            }
            messageBox.appendChild(ul);
        }
        messageBox.hidden = false;
        messageBox.setAttribute("role", kind === "error" ? "alert" : "status");
    }

    function clearMessage() {
        messageBox.hidden = true;
        messageBox.textContent = "";
    }

    // ------------------------------------------------------------------
    // 出張先の現地状況（GET weather?selectedCity=...）
    // ------------------------------------------------------------------
    // サーバーが期待する都市名（従来と同じ）。空白はアンダースコアにする。
    function cityParam(value) { return value.replace(/ /g, "_"); }

    var weatherSeq = 0;

    function weatherView(state) {
        $("weather-empty").hidden = state !== "empty";
        $("weather-loading").hidden = state !== "loading";
        $("weather-error").hidden = state !== "error";
        $("weather-body").hidden = state !== "ok";
    }

    function weatherFailed(message) {
        setText("weather-error", message);
        weatherView("error");
    }

    function renderWeather(data, label) {
        var co = data && data.current_observation;
        if (!co) {
            weatherFailed("現地状況のデータを読み取れませんでした。");
            return;
        }
        var loc = co.display_location || {};
        var condition = co.weather;
        var tempC = num(co.temp_c);
        var feelsC = num(co.feelslike_c);
        var windKph = num(co.wind_kph);
        var visKm = num(co.visibility_km);
        var dir = WIND_DIR.hasOwnProperty(co.wind_dir) ? WIND_DIR[co.wind_dir] : co.wind_dir;

        setText("w-place", label);
        setText("w-country", [loc.city, loc.state_name].filter(Boolean).join(", "));
        setText("w-cond", conditionToJa(condition));
        setText("w-temp-c", tempC === null ? "—" : String(tempC));
        setText("w-feels", feelsC === null ? "—" : feelsC + " ℃");
        setText("w-wind", windKph === null ? "—" : windKph === 0 ? "ほぼ無風" : (dir ? dir + "の風 " : "") + windKph + " km/h");
        setText("w-vis", visKm === null ? "—" : visKm + " km");
        setText("w-humidity", co.relative_humidity ? co.relative_humidity : "—");
        $("w-icon").src = iconFor(condition);
        weatherView("ok");
    }

    function loadWeather() {
        var select = $("destination");
        var value = select.value;
        var seq = ++weatherSeq;
        if (!value) {
            weatherView("empty");
            return;
        }
        var label = select.options[select.selectedIndex].text;
        weatherView("loading");

        fetch("/businesstrip/weather?selectedCity=" + encodeURIComponent(cityParam(value)))
            .then(function (res) {
                if (!res.ok) { throw new Error("HTTP " + res.status); }
                return res.json();
            })
            .then(function (data) {
                if (seq === weatherSeq) { renderWeather(data, label); }
            })
            .catch(function () {
                if (seq === weatherSeq) {
                    weatherFailed("現地状況を取得できませんでした。申請は続けられます。時間をおいて、もう一度出張先を選択してください。");
                }
            });
    }

    // ------------------------------------------------------------------
    // 出張期間と宿泊の空き状況（GET availability?date=M/d/yyyy）
    // ------------------------------------------------------------------
    var STATUS_TEXT = {
        idle: "日付を選択すると、宿泊の空き状況を確認します。",
        checking: "空き状況を確認しています…",
        ok: "✓ 宿泊できます",
        ng: "✕ 満室のため宿泊できません。別の日付を選択してください。",
        error: "! 空き状況を確認できませんでした。もう一度日付を選択してください。"
    };

    var dates = {
        from: { date: null, state: "idle", seq: 0, input: $("date-from"), status: $("date-from-status") },
        to: { date: null, state: "idle", seq: 0, input: $("date-to"), status: $("date-to-status") }
    };

    function setState(slot, state) {
        slot.state = state;
        slot.status.dataset.state = state;
        slot.status.textContent = STATUS_TEXT[state];
        slot.input.classList.remove("is-invalid");
        slot.input.removeAttribute("aria-invalid");
    }

    function checkAvailability(slot, date) {
        var seq = ++slot.seq;
        slot.date = date;
        setState(slot, "checking");

        fetch("/businesstrip/availability?date=" + encodeURIComponent(toApiDate(date)))
            .then(function (res) {
                if (seq !== slot.seq) { return; }
                if (res.status === 200) {
                    setState(slot, "ok");
                } else if (res.status === 201) {
                    setState(slot, "ng");
                } else {
                    setState(slot, "error");
                }
            })
            .catch(function () {
                if (seq === slot.seq) { setState(slot, "error"); }
            });
    }

    function pikadayOptions(slot) {
        var today = startOfDay(new Date());
        var limit = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());
        return {
            field: slot.input,
            firstDay: 0,
            minDate: today,
            maxDate: limit,
            yearRange: [today.getFullYear(), limit.getFullYear()],
            showMonthAfterYear: true,
            yearSuffix: "年",
            toString: function (date) { return formatJa(date); },
            i18n: {
                previousMonth: "前の月",
                nextMonth: "次の月",
                months: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
                weekdays: ["日曜日", "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"],
                weekdaysShort: WEEKDAYS_SHORT
            }
        };
    }

    var pickerFrom = new Pikaday((function () {
        var o = pikadayOptions(dates.from);
        o.onSelect = function (date) {
            clearMessage();
            checkAvailability(dates.from, date);
            // 終了日は開始日より前にできない
            pickerTo.setMinDate(startOfDay(date));
            if (dates.to.date && dates.to.date < startOfDay(date)) {
                pickerTo.setDate(null);
                dates.to.date = null;
                dates.to.seq++;
                setState(dates.to, "idle");
            }
        };
        return o;
    })());

    var pickerTo = new Pikaday((function () {
        var o = pikadayOptions(dates.to);
        o.onSelect = function (date) {
            clearMessage();
            checkAvailability(dates.to, date);
        };
        return o;
    })());

    // ------------------------------------------------------------------
    // 申請（従来どおりブラウザ内のみ。サーバーへは送信しない）
    // ------------------------------------------------------------------
    function markInvalid(el) {
        el.classList.add("is-invalid");
        el.setAttribute("aria-invalid", "true");
    }

    function validate() {
        var errors = [];
        var first = null;
        var destination = $("destination");

        destination.classList.remove("is-invalid");
        destination.removeAttribute("aria-invalid");

        if (!destination.value) {
            errors.push("出張先を選択してください。");
            markInvalid(destination);
            first = first || destination;
        }
        ["from", "to"].forEach(function (key) {
            var slot = dates[key];
            var name = key === "from" ? "出張開始日" : "出張終了日";
            var problem = null;
            if (!slot.date) {
                problem = name + "を選択してください。";
            } else if (slot.state === "checking") {
                problem = name + "の空き状況を確認中です。少し待ってからもう一度お試しください。";
            } else if (slot.state === "ng") {
                problem = name + "は満室のため宿泊できません。別の日付を選択してください。";
            } else if (slot.state === "error") {
                problem = name + "の空き状況を確認できていません。日付を選択し直してください。";
            }
            if (problem) {
                errors.push(problem);
                markInvalid(slot.input);
                first = first || slot.input;
            }
        });
        return { errors: errors, focus: first };
    }

    function addSummaryRow(list, term, description) {
        var dt = document.createElement("dt");
        dt.textContent = term;
        var dd = document.createElement("dd");
        dd.textContent = description;
        list.appendChild(dt);
        list.appendChild(dd);
    }

    var dialog = $("confirm");

    function finishRequest() {
        showMessage("success", "出張申請を受け付けました。※本システムはサンプルのため、申請内容は保存されません。");
        resetForm(true);
        window.scrollTo(0, 0);
    }

    function openConfirm() {
        var select = $("destination");
        var list = $("confirm-summary");
        list.textContent = "";
        addSummaryRow(list, "出張先", select.options[select.selectedIndex].text);
        addSummaryRow(list, "出張期間", formatJa(dates.from.date) + " ～ " + formatJa(dates.to.date));
        addSummaryRow(list, "宿泊の空き", "確認済み");

        if (typeof dialog.showModal !== "function") {
            if (window.confirm("この内容で出張を申請しますか？")) { finishRequest(); }
            return;
        }
        dialog.showModal();
    }

    function resetForm(keepMessage) {
        weatherSeq++;
        $("destination").value = "";
        $("destination").classList.remove("is-invalid");
        $("destination").removeAttribute("aria-invalid");
        pickerFrom.setDate(null);
        pickerTo.setDate(null);
        pickerTo.setMinDate(startOfDay(new Date()));
        ["from", "to"].forEach(function (key) {
            dates[key].date = null;
            dates[key].seq++;
            setState(dates[key], "idle");
        });
        weatherView("empty");
        if (!keepMessage) { clearMessage(); }
    }

    $("destination").addEventListener("change", function () {
        clearMessage();
        this.classList.remove("is-invalid");
        this.removeAttribute("aria-invalid");
        loadWeather();
    });

    $("trip-form").addEventListener("submit", function (event) {
        event.preventDefault();
        var result = validate();
        if (result.errors.length > 0) {
            showMessage("error", result.errors);
            if (result.focus) { result.focus.focus(); }
            return;
        }
        clearMessage();
        openConfirm();
    });

    $("reset").addEventListener("click", function () { resetForm(false); });

    $("confirm-cancel").addEventListener("click", function () { dialog.close(); });

    $("confirm-ok").addEventListener("click", function () {
        dialog.close();
        finishRequest();
    });

    // 画面の再表示時（戻る操作など）に、ブラウザが保持した選択値と表示を合わせる
    if ($("destination").value) { loadWeather(); }
})();
