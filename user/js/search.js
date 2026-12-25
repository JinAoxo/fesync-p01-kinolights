/*
 * 검색 페이지 인기 작품 출력 및 실시간 검색
 * 마크업: HTML의 숨긴 틀 <div class="wrap-template" hidden> 안 .card-movie, .text-empty
 * 데이터: assets/data/contents.json 의 "contents" 목록
 */

var SEARCH_DATA_URL = "../../assets/data/contents.json";
var PLATFORM_ICON_PATH = "../../assets/images/common/platform/icon-platform-";
var POSTER_PATH = "../../assets/images/common/poster/";
var POSTER_EMPTY = "img-poster-empty.svg";

var PLATFORM_NAMES = {
    netflix: "넷플릭스",
    tving: "티빙",
    "coupang-play": "쿠팡플레이",
    "disney-plus": "디즈니+",
    wavve: "웨이브",
    laftel: "라프텔",
    watcha: "왓챠",
    "apple-tv": "Apple TV",
    "amazon-video": "아마존 프라임 비디오",
    cinefox: "씨네폭스"
};

var allContents = [];

document.addEventListener("DOMContentLoaded", function () {
    var list = document.querySelector(".list-poster");
    var titleEl = document.querySelector("#search-list-title");
    var searchForm = document.querySelector(".form-search");
    var searchInput = document.querySelector("#search-input");

    if (!list) {
        return;
    }

    fetch(SEARCH_DATA_URL)
        .then(function (response) {
            if (!response.ok) {
                throw new Error(response.status);
            }
            return response.json();
        })
        .then(function (data) {
            allContents = data.contents || [];

            if (allContents.length === 0) {
                showMessage(list, "등록된 작품이 없습니다.");
                return;
            }

            // 초기 화면: 인기순 상위 10개 출력
            renderList(list, allContents.slice(0, 10));
        })
        .catch(function (error) {
            console.error("Search Error:", error);
            showMessage(list, "작품 정보를 불러오지 못했습니다.");
        });

    // 검색 실행
    if (searchForm && searchInput) {
        searchForm.addEventListener("submit", function (e) {
            e.preventDefault();
            var keyword = searchInput.value.trim().toLowerCase();

            if (!keyword) {
                titleEl.textContent = "오늘의 인기 작품";
                renderList(list, allContents.slice(0, 10));
                return;
            }

            var matched = allContents.filter(function (item) {
                var title = (item.title || "").toLowerCase();
                var genre = (item.genre || []).join(" ").toLowerCase();
                var director = (item.director || "").toLowerCase();
                var cast = (item.cast || []).join(" ").toLowerCase();

                return (
                    title.includes(keyword) ||
                    genre.includes(keyword) ||
                    director.includes(keyword) ||
                    cast.includes(keyword)
                );
            });

            titleEl.textContent = "‘" + searchInput.value.trim() + "’ 검색 결과 (" + matched.length + ")";
            renderList(list, matched);
        });
    }
});

function renderList(list, items) {
    list.textContent = "";

    if (items.length === 0) {
        showMessage(list, "검색 결과가 없습니다.");
        return;
    }

    items.forEach(function (item) {
        list.appendChild(createCard(item));
    });
}

function cloneTemplate(selector) {
    return document.querySelector(".wrap-template " + selector).cloneNode(true);
}

function createCard(item) {
    var node = cloneTemplate("li");
    var poster = node.querySelector(".img-poster img");
    var platformIcon = node.querySelector(".text-platform img");

    if (!item.poster) {
        poster.src = POSTER_PATH + POSTER_EMPTY;
    } else if (item.poster.startsWith("http")) {
        poster.src = item.poster;
    } else {
        poster.src = POSTER_PATH + item.poster;
    }
    poster.alt = item.title;

    // 누르면 해당 작품의 상세 페이지로 이동 (예정작 & 신작과 같은 방식)
    node.querySelector(".card-movie").href = "detail.html?id=" + item.id;
    node.querySelector(".title-card").textContent = item.title;

    var rating = node.querySelector(".text-rating");
    rating.classList.add(getRatingClass(item.rating));
    rating.querySelector(".text-score").textContent =
        item.rating === null || item.rating === undefined ? "-" : item.rating.toFixed(1) + "%";

    node.querySelector(".text-genre").textContent =
        item.genre && item.genre.length > 0
            ? item.genre.join(", ")
            : (item.type || []).join(", ");

    var firstPlatform = item.platform && item.platform[0];
    if (firstPlatform) {
        platformIcon.src = PLATFORM_ICON_PATH + firstPlatform + ".svg";
        node.querySelector(".text-platform .text-name").textContent =
            PLATFORM_NAMES[firstPlatform] || firstPlatform;
    }

    return node;
}

function getRatingClass(rating) {
    if (rating === null || rating === undefined) return "rating-none";
    if (rating >= 66.6) return "rating-high";
    if (rating >= 33.3) return "rating-mid";
    return "rating-low";
}

function showMessage(list, message) {
    var node = cloneTemplate(".text-empty");
    node.textContent = message;
    list.appendChild(node);
}