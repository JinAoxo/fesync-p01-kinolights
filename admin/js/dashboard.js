/*
 * 관리자 대시보드 데이터 연동 및 차트 렌더링
 * 경로 기준: admin/index.html
 * 데이터: assets/data/contents.json 의 "contents" 목록
 * Live Server처럼 http로 열어야 fetch가 정상 동작합니다.
 */

var DASHBOARD_DATA_URL = "../assets/data/contents.json";

document.addEventListener("DOMContentLoaded", function () {
    loadDashboardData();
});

function loadDashboardData() {
    fetch(DASHBOARD_DATA_URL)
        .then(function (response) {
            if (!response.ok) {
                throw new Error(response.status);
            }

            return response.json();
        })
        .then(function (data) {
            var contents = Array.isArray(data.contents) ? data.contents : [];

            renderSummary(contents);
            renderDonutChart(contents);
            renderRecentContents(contents);
            bindPeriodTabs();
        })
        .catch(function (error) {
            console.error("Dashboard Data Error:", error);
        });
}

// 1. 요약 카드 (contents.json에 있는 전체 콘텐츠 수만 연결, 나머지는 비워둠)
function renderSummary(contents) {
    setText("total-contents", contents.length.toLocaleString());
}

// 2. 도넛 차트 (공개 vs 비공개/예정)
function renderDonutChart(contents) {
    var canvas = document.getElementById("content-donut-chart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    var total = contents.length;
    var privateCount = contents.filter(function (item) {
        return item.isUpcoming === true;
    }).length;
    var publicCount = total - privateCount;

    var publicRate = total > 0 ? ((publicCount / total) * 100).toFixed(1) : "0.0";
    var privateRate = total > 0 ? ((privateCount / total) * 100).toFixed(1) : "0.0";

    setText("donut-total", total.toLocaleString());
    setLegend("legend-public", publicCount, publicRate);
    setLegend("legend-private", privateCount, privateRate);

    var ctx = canvas.getContext("2d");

    new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: ["공개", "비공개"],
            datasets: [
                {
                    data: [publicCount, privateCount],
                    backgroundColor: ["#10b981", "#e2e8f0"],
                    borderWidth: 0,
                    hoverOffset: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "72%",
            plugins: {
                legend: { display: false }
            }
        }
    });
}

// 3. 기간 탭 전환 (7일 / 30일 / 전체)
function bindPeriodTabs() {
    var tabBtns = document.querySelectorAll(".btn-period");

    tabBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
            tabBtns.forEach(function (b) {
                b.classList.remove("active");
            });
            btn.classList.add("active");
        });
    });
}

// 4. 최근 등록된 콘텐츠 5건 (cloneNode 사용)
function renderRecentContents(contents) {
    var tbody = document.getElementById("recent-contents-body");

    if (!tbody) {
        return;
    }

    tbody.textContent = "";

    var sorted = contents.slice().sort(function (a, b) {
        var dateA = a.releaseDate || a.openDate || "";
        var dateB = b.releaseDate || b.openDate || "";
        return dateB.localeCompare(dateA);
    });

    sorted.slice(0, 5).forEach(function (item, index) {
        var row = cloneTemplate(".row-content");
        var isUpcoming = item.isUpcoming === true;
        var genre = Array.isArray(item.genre) && item.genre.length > 0 ? item.genre[0] : "-";
        var date = item.releaseDate || item.openDate || "-";

        row.querySelector(".cell-no").textContent = String(index + 1);
        row.querySelector(".cell-title").textContent = item.title || "-";
        row.querySelector(".cell-genre").textContent = genre;
        row.querySelector(".cell-date").textContent = date;

        var statusEl = row.querySelector(".cell-status");
        var dotEl = row.querySelector(".cell-dot");
        statusEl.classList.add(isUpcoming ? "text-private" : "text-public");
        dotEl.classList.add(isUpcoming ? "badge-private" : "badge-public");
        row.querySelector(".cell-status-text").textContent = isUpcoming ? "비공개" : "공개";

        tbody.appendChild(row);
    });
}

// 공통 유틸
function cloneTemplate(selector) {
    return document.querySelector(".wrap-template " + selector).cloneNode(true);
}

function setText(id, value) {
    var el = document.getElementById(id);

    if (el) {
        el.textContent = value;
    }
}

function setLegend(id, count, rate) {
    var el = document.getElementById(id);

    if (!el) {
        return;
    }

    el.textContent = "";

    var strong = document.createElement("strong");
    strong.textContent = count.toLocaleString() + "건";
    el.appendChild(strong);
    el.appendChild(document.createTextNode(" (" + rate + "%)"));
}