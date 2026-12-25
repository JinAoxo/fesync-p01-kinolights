/*
 * 탐색 페이지 작품 목록 출력 및 필터링
 * 마크업: HTML의 숨긴 틀 <div class="wrap-template" hidden> 안 .card-movie, .text-empty
 * 데이터: assets/data/contents.json 의 "contents" 목록
 * Live Server처럼 http로 열어야 동작합니다. 파일로 직접 열면 fetch가 차단됩니다.
 */

var EXPLORE_DATA_URL = "../../assets/data/contents.json";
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
var rangeUpdaters = [];
var filterState = {
    search: "",
    platform: "all",
    tabType: "all",
    types: [],
    genres: [],
    countries: [],
    ages: [],
    yearChip: null,
    priceChip: null,
    runtimeChip: null,
    excludePurchase: false,
    sort: "popular"
};

document.addEventListener("DOMContentLoaded", function () {
    var list = document.querySelector(".list-poster");

    if (!list) {
        return;
    }

    bindMobileToggle();
    bindEvents(list);

    fetch(EXPLORE_DATA_URL)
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

            applyFilters(list);
        })
        .catch(function (error) {
            console.error("Explore Error:", error);
            showMessage(list, "작품 정보를 불러오지 못했습니다.");
        });
});

// 모바일 필터 상세 접기/펼치기
function bindMobileToggle() {
    var toggleBtn = document.querySelector(".btn-filter-toggle");
    var detailPanel = document.querySelector("#filter-detail");

    if (!toggleBtn || !detailPanel) {
        return;
    }

    toggleBtn.addEventListener("click", function () {
        var isOpen = detailPanel.classList.toggle("is-open");
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
    });
}

// 양방향 슬라이더: 중간 클릭 이동 + 선택 구간 색상 채우기 + 최소/최대 숫자 갱신
function initDualRanges(list) {
    var groups = [
        { name: "rating", suffix: "%", isTraffic: true, decimals: 0 },
        { name: "star", suffix: "", isTraffic: false, decimals: 1 },
        { name: "year", suffix: "", isTraffic: false, decimals: 0 },
        { name: "imdb", suffix: "", isTraffic: false, decimals: 1 },
        { name: "rt", suffix: "", isTraffic: false, decimals: 0 },
        { name: "price", suffix: "원", isTraffic: false, decimals: 0 },
        { name: "runtime", suffix: "분", isTraffic: false, decimals: 0 }
    ];

    groups.forEach(function (g) {
        var minInput = document.querySelector('[data-range="' + g.name + '-min"]');
        var maxInput = document.querySelector('[data-range="' + g.name + '-max"]');
        if (!minInput || !maxInput) return;

        var wrap = minInput.closest(".range-track-wrap");
        var minLabel = document.querySelector('[data-range-label="' + g.name + '-min"]');
        var maxLabel = document.querySelector('[data-range-label="' + g.name + '-max"]');

        function updateTrack() {
            var min = Number(minInput.min);
            var max = Number(minInput.max);
            var valMin = Number(minInput.value);
            var valMax = Number(maxInput.value);

            var p1 = ((valMin - min) / (max - min)) * 100;
            var p2 = ((valMax - min) / (max - min)) * 100;

            // 하단 숫자 갱신
            if (minLabel) minLabel.textContent = formatRangeText(g, valMin, max, false);
            if (maxLabel) maxLabel.textContent = formatRangeText(g, valMax, max, true);

            // 바깥쪽은 회색(#333333), 선택 구간(p1~p2)만 색상 표시
            var gray = "#333333";
            var bg;
            if (g.isTraffic) {
                bg =
                    "linear-gradient(to right, " +
                    gray + " 0%, " + gray + " " + p1 + "%, " +
                    "#ef4444 " + Math.max(p1, 0) + "%, #ef4444 " + Math.min(p2, 33.3) + "%, " +
                    "#eab308 " + Math.max(p1, 33.3) + "%, #eab308 " + Math.min(p2, 66.6) + "%, " +
                    "#22c55e " + Math.max(p1, 66.6) + "%, #22c55e " + p2 + "%, " +
                    gray + " " + p2 + "%, " + gray + " 100%)";
            } else {
                bg =
                    "linear-gradient(to right, " +
                    gray + " 0%, " + gray + " " + p1 + "%, " +
                    "#4b7cf3 " + p1 + "%, #4b7cf3 " + p2 + "%, " +
                    gray + " " + p2 + "%, " + gray + " 100%)";
            }
            wrap.style.setProperty("--range-bg", bg);
        }

        minInput.addEventListener("input", function () {
            if (Number(minInput.value) > Number(maxInput.value)) {
                minInput.value = maxInput.value;
            }
            clearChipForRange(g.name);
            updateTrack();
            applyFilters(list);
        });

        maxInput.addEventListener("input", function () {
            if (Number(maxInput.value) < Number(minInput.value)) {
                maxInput.value = minInput.value;
            }
            clearChipForRange(g.name);
            updateTrack();
            applyFilters(list);
        });

        // 트랙 중간을 클릭했을 때 더 가까운 핸들을 그 위치로 즉시 이동
        wrap.addEventListener("mousedown", function (e) {
            var rect = wrap.getBoundingClientRect();
            var ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
            var min = Number(minInput.min);
            var max = Number(minInput.max);
            var step = Number(minInput.step) || 1;
            var clickedValue = min + Math.round(((max - min) * ratio) / step) * step;

            var distMin = Math.abs(clickedValue - Number(minInput.value));
            var distMax = Math.abs(clickedValue - Number(maxInput.value));

            if (distMin <= distMax) {
                minInput.value = Math.min(clickedValue, Number(maxInput.value));
            } else {
                maxInput.value = Math.max(clickedValue, Number(minInput.value));
            }

            clearChipForRange(g.name);
            updateTrack();
            applyFilters(list);
        });

        rangeUpdaters.push(function reset() {
            minInput.value = minInput.min;
            maxInput.value = maxInput.max;
            updateTrack();
        });

        updateTrack();
    });
}

function formatRangeText(g, value, max, isMax) {
    var text = g.name === "price" ? value.toLocaleString() : value.toFixed(g.decimals);
    text += g.suffix;
    if (isMax && (g.name === "price" || g.name === "runtime") && value >= max) {
        text += "+";
    }
    return text;
}

function clearChipForRange(name) {
    if (name === "year") {
        filterState.yearChip = null;
        clearPressed("[data-year]");
    } else if (name === "price") {
        filterState.priceChip = null;
        clearPressed("[data-price]");
    } else if (name === "runtime") {
        filterState.runtimeChip = null;
        clearPressed("[data-runtime]");
    }
}

function getRangeValues(name) {
    var minInput = document.querySelector('[data-range="' + name + '-min"]');
    var maxInput = document.querySelector('[data-range="' + name + '-max"]');
    return {
        min: minInput ? Number(minInput.value) : 0,
        max: maxInput ? Number(maxInput.value) : Infinity,
        limitMin: minInput ? Number(minInput.min) : 0,
        limitMax: maxInput ? Number(maxInput.max) : Infinity
    };
}

// 모든 필터/검색/정렬 이벤트 연결
function bindEvents(list) {
    initDualRanges(list);

    // 검색
    var searchForm = document.querySelector(".form-search");
    var searchInput = document.querySelector("#filter-search-input");
    if (searchForm && searchInput) {
        searchForm.addEventListener("submit", function (e) {
            e.preventDefault();
            filterState.search = searchInput.value.trim().toLowerCase();
            applyFilters(list);
        });
    }

    // OTT 플랫폼 (단일 선택)
    var platformBtns = document.querySelectorAll("[data-platform]");
    platformBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
            platformBtns.forEach(function (b) {
                b.setAttribute("aria-pressed", "false");
            });
            btn.setAttribute("aria-pressed", "true");
            filterState.platform = btn.dataset.platform;
            applyFilters(list);
        });
    });

    // 상단 카테고리 탭 메뉴
    var tabBtns = document.querySelectorAll(".btn-tab[data-type]");
    tabBtns.forEach(function (tab) {
        tab.addEventListener("click", function (e) {
            e.preventDefault();
            tabBtns.forEach(function (t) {
                t.removeAttribute("aria-current");
            });
            tab.setAttribute("aria-current", "page");
            filterState.tabType = tab.dataset.type;
            applyFilters(list);
        });
    });

    // 다중 선택 그룹
    bindMultiGroup(".genre-top [data-type]", filterState.types, "type", list);
    bindMultiGroup("[data-genre]", filterState.genres, "genre", list);
    bindMultiGroup("[data-country]", filterState.countries, "country", list);
    bindMultiGroup("[data-age]", filterState.ages, "age", list);

    // 추천 / 서브 필터 토글 (구매/대여 제외 연동)
    document.querySelectorAll("[data-recommend]").forEach(function (btn) {
        btn.addEventListener("click", function () {
            var next = btn.getAttribute("aria-pressed") !== "true";
            btn.setAttribute("aria-pressed", String(next));

            if (btn.dataset.recommend === "exclude-purchase") {
                filterState.excludePurchase = next;
                document.querySelectorAll('[data-recommend="exclude-purchase"]').forEach(function (b) {
                    b.setAttribute("aria-pressed", String(next));
                });
                applyFilters(list);
            }
        });
    });

    // 공개연도 / 가격 / 상영시간 빠른 선택 칩
    bindToggleChip("[data-year]", "year", function (val) {
        filterState.yearChip = val;
        applyFilters(list);
    });
    bindToggleChip("[data-price]", "price", function (val) {
        filterState.priceChip = val;
        applyFilters(list);
    });
    bindToggleChip("[data-runtime]", "runtime", function (val) {
        filterState.runtimeChip = val;
        applyFilters(list);
    });

    // 정렬 드롭다운
    var sortSelect = document.querySelector(".sort-select");
    if (sortSelect) {
        sortSelect.addEventListener("change", function () {
            filterState.sort = sortSelect.value;
            applyFilters(list);
        });
    }

    // 전체 선택 버튼
    document.querySelectorAll(".filter-group .btn-select-all").forEach(function (btn) {
        btn.addEventListener("click", function () {
            var group = btn.closest(".filter-group");
            var chips = group.querySelectorAll("[data-type], [data-genre], [data-country], [data-age]");
            var allPressed = Array.from(chips).every(function (c) {
                return c.getAttribute("aria-pressed") === "true";
            });

            chips.forEach(function (c) {
                c.setAttribute("aria-pressed", String(!allPressed));
                if (c.dataset.genre) updateArray(filterState.genres, c.dataset.genre, !allPressed);
                else if (c.dataset.country) updateArray(filterState.countries, c.dataset.country, !allPressed);
                else if (c.dataset.type) updateArray(filterState.types, c.dataset.type, !allPressed);
                else if (c.dataset.age) updateArray(filterState.ages, c.dataset.age, !allPressed);
            });
            applyFilters(list);
        });
    });

    // 초기화 버튼
    var resetBtn = document.querySelector(".btn-reset");
    if (resetBtn) {
        resetBtn.addEventListener("click", function () {
            filterState.search = "";
            filterState.platform = "all";
            filterState.tabType = "all";
            filterState.types = [];
            filterState.genres = [];
            filterState.countries = [];
            filterState.ages = [];
            filterState.yearChip = null;
            filterState.priceChip = null;
            filterState.runtimeChip = null;
            filterState.excludePurchase = false;
            filterState.sort = "popular";

            if (searchInput) searchInput.value = "";
            if (sortSelect) sortSelect.value = "popular";

            platformBtns.forEach(function (b) {
                b.setAttribute("aria-pressed", String(b.dataset.platform === "all"));
            });
            tabBtns.forEach(function (t) {
                if (t.dataset.type === "all") t.setAttribute("aria-current", "page");
                else t.removeAttribute("aria-current");
            });
            clearPressed(".genre-top [data-type], [data-genre], [data-country], [data-age], [data-year], [data-price], [data-runtime], [data-recommend]");

            rangeUpdaters.forEach(function (resetFn) {
                resetFn();
            });

            applyFilters(list);
        });
    }
}

function clearPressed(selector) {
    document.querySelectorAll(selector).forEach(function (b) {
        b.setAttribute("aria-pressed", "false");
    });
}

function bindToggleChip(selector, key, callback) {
    var btns = document.querySelectorAll(selector);
    btns.forEach(function (btn) {
        btn.addEventListener("click", function () {
            var wasPressed = btn.getAttribute("aria-pressed") === "true";
            btns.forEach(function (b) {
                b.setAttribute("aria-pressed", "false");
            });
            if (wasPressed) {
                callback(null);
            } else {
                btn.setAttribute("aria-pressed", "true");
                callback(btn.dataset[key]);
            }
        });
    });
}

function bindMultiGroup(selector, targetArr, key, list) {
    document.querySelectorAll(selector).forEach(function (btn) {
        btn.addEventListener("click", function () {
            var next = btn.getAttribute("aria-pressed") !== "true";
            btn.setAttribute("aria-pressed", String(next));
            updateArray(targetArr, btn.dataset[key], next);
            applyFilters(list);
        });
    });
}

function updateArray(arr, value, shouldAdd) {
    var idx = arr.indexOf(value);
    if (shouldAdd && idx === -1) arr.push(value);
    else if (!shouldAdd && idx !== -1) arr.splice(idx, 1);
}

// 필터 + 정렬 적용
function applyFilters(list) {
    var rRating = getRangeValues("rating");
    var rStar = getRangeValues("star");
    var rYear = getRangeValues("year");
    var rImdb = getRangeValues("imdb");
    var rRt = getRangeValues("rt");
    var rPrice = getRangeValues("price");
    var rRuntime = getRangeValues("runtime");

    var filtered = allContents.filter(function (item) {
        if (filterState.search) {
            if (!(item.title || "").toLowerCase().includes(filterState.search)) return false;
        }
        if (filterState.platform !== "all") {
            if (!item.platform || !item.platform.includes(filterState.platform)) return false;
        }
        if (filterState.tabType !== "all") {
            if (!item.type || !item.type.includes(filterState.tabType)) return false;
        }
        if (filterState.types.length > 0) {
            var matchType = filterState.types.some(function (t) {
                return item.type && item.type.some(function (it) { return t.includes(it); });
            });
            if (!matchType) return false;
        }
        if (filterState.genres.length > 0) {
            var matchGenre = filterState.genres.some(function (g) {
                return item.genre && item.genre.includes(g);
            });
            if (!matchGenre) return false;
        }
        if (filterState.countries.length > 0) {
            var matchCountry = filterState.countries.some(function (c) {
                return item.country && item.country.includes(c);
            });
            if (!matchCountry) return false;
        }
        // 신호등 지수
        if (rRating.min > rRating.limitMin || rRating.max < rRating.limitMax) {
            if (item.rating === null || item.rating === undefined) return false;
            if (item.rating < rRating.min || item.rating > rRating.max) return false;
        }
        // 별점
        if (rStar.min > rStar.limitMin || rStar.max < rStar.limitMax) {
            if (item.star === null || item.star === undefined) return false;
            if (item.star < rStar.min || item.star > rStar.max) return false;
        }
        // 관람등급
        if (filterState.ages.length > 0) {
            if (!filterState.ages.includes(item.ageRating)) return false;
        }
        // 공개연도
        if (filterState.yearChip) {
            var y = item.releaseYear || 0;
            if (filterState.yearChip === "this" && y !== 2026) return false;
            if (filterState.yearChip === "2020s" && (y < 2020 || y >= 2030)) return false;
            if (filterState.yearChip === "2010s" && (y < 2010 || y >= 2020)) return false;
            if (filterState.yearChip === "2000s" && (y < 2000 || y >= 2010)) return false;
            if (filterState.yearChip === "1990s" && (y < 1990 || y >= 2000)) return false;
        } else if (rYear.min > rYear.limitMin || rYear.max < rYear.limitMax) {
            var yr = item.releaseYear || 0;
            if (yr < rYear.min || yr > rYear.max) return false;
        }
        // IMDB
        if (rImdb.min > rImdb.limitMin || rImdb.max < rImdb.limitMax) {
            var imdb = item.overseasRating && item.overseasRating.imdb;
            if (imdb === null || imdb === undefined || imdb < rImdb.min || imdb > rImdb.max) return false;
        }
        // 로튼토마토
        if (rRt.min > rRt.limitMin || rRt.max < rRt.limitMax) {
            var rt = item.overseasRating && item.overseasRating.rottenTomatoes;
            if (rt === null || rt === undefined || rt < rRt.min || rt > rRt.max) return false;
        }
        // 구매/대여 제외
        if (filterState.excludePurchase) {
            var onlyPaid = item.offers && item.offers.length > 0 && item.offers.every(function (o) {
                return o.type === "구매" || o.type === "대여";
            });
            if (onlyPaid) return false;
        }
        // 가격
        if (filterState.priceChip) {
            var minPrice = getMinPrice(item);
            if (filterState.priceChip === "over5000") {
                if (minPrice < 5000) return false;
            } else if (minPrice > Number(filterState.priceChip)) {
                return false;
            }
        } else if (rPrice.min > rPrice.limitMin || rPrice.max < rPrice.limitMax) {
            var mp = getMinPrice(item);
            if (mp < rPrice.min || (rPrice.max < rPrice.limitMax && mp > rPrice.max)) return false;
        }
        // 상영시간
        if (filterState.runtimeChip) {
            var run = item.runningTime;
            if (run === null || run === undefined) return false;
            if (filterState.runtimeChip === "over200") {
                if (run < 200) return false;
            } else if (run > Number(filterState.runtimeChip)) {
                return false;
            }
        } else if (rRuntime.min > rRuntime.limitMin || rRuntime.max < rRuntime.limitMax) {
            var rtTime = item.runningTime;
            if (rtTime === null || rtTime === undefined) return false;
            if (rtTime < rRuntime.min || (rRuntime.max < rRuntime.limitMax && rtTime > rRuntime.max)) return false;
        }
        return true;
    });

    if (filterState.sort === "rating") {
        filtered.sort(function (a, b) {
            return (b.rating || 0) - (a.rating || 0);
        });
    } else if (filterState.sort === "latest") {
        filtered.sort(function (a, b) {
            return (b.releaseDate || b.openDate || "").localeCompare(a.releaseDate || a.openDate || "");
        });
    }

    renderList(list, filtered);
}

function getMinPrice(item) {
    if (!item.offers || item.offers.length === 0) return 0;
    return Math.min.apply(null, item.offers.map(function (o) {
        return o.price || 0;
    }));
}

function renderList(list, items) {
    list.textContent = "";

    if (items.length === 0) {
        showMessage(list, "조건에 맞는 작품이 없습니다.");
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