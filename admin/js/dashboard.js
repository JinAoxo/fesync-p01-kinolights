var DASHBOARD_DATA_URL = "../assets/data/contents.json";
var lineChartInstance = null;

// 임시 더미 데이터
var DUMMY_SUMMARY = {
    contentsDiff: "전일 대비 +3건",
    members: 3782,
    membersDiff: "전일 대비 +42명",
    collections: 9,
    collectionsDiff: "전일 대비 +1개",
    views: 425317,
    viewsDiff: "전일 대비 +12,450회"
};

var DUMMY_LINE_DATA = {
    "7d": {
        labels: ["12/23", "12/24", "12/25", "12/26", "12/27", "12/28", "12/29"],
        values: [4, 7, 5, 9, 6, 12, 8]
    },
    "30d": {
        labels: ["1주차", "2주차", "3주차", "4주차"],
        values: [18, 25, 21, 34]
    },
    "all": {
        labels: ["7월", "8월", "9월", "10월", "11월", "12월"],
        values: [12, 19, 15, 24, 29, 38]
    }
};

var DUMMY_ACTIVITIES = [
    { icon: "+", cls: "icon-add", type: "콘텐츠 등록", desc: "신규 영화 '인터스텔라' 등록 완료", time: "10분 전" },
    { icon: "✎", cls: "icon-edit", type: "콘텐츠 수정", desc: "'오펜하이머' OTT 플랫폼 정보 업데이트", time: "1시간 전" },
    { icon: "★", cls: "icon-col", type: "컬렉션 추가", desc: "'연말에 보기 좋은 영화' 컬렉션 생성", time: "3시간 전" },
    { icon: "→", cls: "icon-login", type: "관리자 접속", desc: "admin 계정 로그인", time: "5시간 전" },
    { icon: "×", cls: "icon-del", type: "콘텐츠 숨김", desc: "만료된 예정작 1건 비공개 전환", time: "어제" }
];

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
            renderLineChart("7d");
            renderDonutChart(contents);
            renderRecentContents(contents);
            renderRecentActivities();
            bindPeriodTabs();
        })
        .catch(function (error) {
            console.error("Dashboard Data Error:", error);
        });
}

function renderSummary(contents) {
    setText("total-contents", contents.length.toLocaleString());
    setText("diff-contents", DUMMY_SUMMARY.contentsDiff);

    setText("total-members", DUMMY_SUMMARY.members.toLocaleString());
    setText("diff-members", DUMMY_SUMMARY.membersDiff);

    setText("total-collections", DUMMY_SUMMARY.collections.toLocaleString());
    setText("diff-collections", DUMMY_SUMMARY.collectionsDiff);

    setText("total-views", DUMMY_SUMMARY.views.toLocaleString());
    setText("diff-views", DUMMY_SUMMARY.viewsDiff);
}

// 기간별 선 그래프 (더미 데이터)
function renderLineChart(period) {
    var canvas = document.getElementById("content-line-chart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    var chartData = DUMMY_LINE_DATA[period] || DUMMY_LINE_DATA["7d"];
    var ctx = canvas.getContext("2d");

    if (lineChartInstance) {
        lineChartInstance.destroy();
    }

    lineChartInstance = new Chart(ctx, {
        type: "line",
        data: {
            labels: chartData.labels,
            datasets: [
                {
                    label: "등록 수",
                    data: chartData.values,
                    borderColor: "#10b981",
                    backgroundColor: "rgba(16, 185, 129, 0.1)",
                    borderWidth: 2,
                    fill: true,
                    tension: 0.35,
                    pointRadius: 3,
                    pointBackgroundColor: "#10b981"
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { precision: 0 }
                }
            }
        }
    });
}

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


function bindPeriodTabs() {
    var tabBtns = document.querySelectorAll(".btn-period");

    tabBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
            tabBtns.forEach(function (b) {
                b.classList.remove("active");
            });
            btn.classList.add("active");
            renderLineChart(btn.dataset.period);
        });
    });
}

// 최근 등록된 콘텐츠 5건 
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

// 최근 활동 내역 5건 (더미 데이터)
function renderRecentActivities() {
    var list = document.getElementById("recent-activity-list");

    if (!list) {
        return;
    }

    list.textContent = "";

    DUMMY_ACTIVITIES.forEach(function (item) {
        var li = cloneTemplate(".item-activity");
        var iconEl = li.querySelector(".icon-activity");

        iconEl.className = "icon-activity " + item.cls;
        iconEl.textContent = item.icon;
        li.querySelector(".text-activity-type").textContent = item.type;
        li.querySelector(".text-activity-desc").textContent = item.desc;
        li.querySelector(".text-activity-time").textContent = item.time;

        list.appendChild(li);
    });
}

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