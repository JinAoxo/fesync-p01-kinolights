// 1. 전체 작품 데이터를 담을 배열
let allContents = [];

// 2. 현재 선택된 필터 상태
const state = {
    search: "",
    platform: "all",       // 단일 선택 (all, netflix, tving ...)
    type: "all",           // 단일 선택 (all, 영화, 드라마 ...)
    genres: [],            // 다중 선택 (["액션", "SF"])
    countries: [],         // 다중 선택 (["한국", "미국"])
    excludePurchase: false, // 구매/대여 제외 여부
    sort: "default",       // 정렬 기준 (default, rating, latest)
};

// DOM 요소 가져오기
const posterListEl = document.querySelector(".explore-content .list-poster");
const searchForm = document.querySelector(".filter-sidebar .filter-search");
const searchInput = document.querySelector("#filter-search-input");
const sortSelect = document.querySelector(".explore-content .sort-select");
const resetBtn = document.querySelector(".filter-sidebar .btn-reset");

// 3. 이미지 경로 처리 함수 (데이터 가이드 규칙 반영)
function getPosterSrc(poster) {
    if (!poster) return "../../assets/images/common/poster/img-poster-empty.svg";
    if (poster.startsWith("http")) return poster;
    return `../../assets/images/common/poster/${poster}`;
}

// 4. 데이터 불러오기 (초기 실행)
async function init() {
    try {
        const res = await fetch("../../assets/data/contents.json");
        const data = await res.json();
        allContents = data.contents;

        bindEvents();
        render();
    } catch (err) {
        console.error("데이터를 불러오지 못했습니다:", err);
    }
}

// 5. 버튼·검색·정렬 이벤트 연결
function bindEvents() {
    // 검색 폼 제출
    if (searchForm) {
        searchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            state.search = searchInput.value.trim().toLowerCase();
            render();
        });
    }

    // OTT 필터 버튼 (단일 선택)
    document.querySelectorAll(".explore-content .group-filter .btn-filter").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.platform = btn.dataset.platform;

            // aria-pressed 상태 갱신
            document.querySelectorAll(".explore-content .group-filter .btn-filter").forEach((b) => {
                b.setAttribute("aria-pressed", b === btn ? "true" : "false");
            });
            render();
        });
    });

    // 탭 메뉴 버튼 (단일 선택)
    document.querySelectorAll(".explore-content .tab-menu .btn-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.type = btn.dataset.type;

            // aria-current 상태 갱신
            document.querySelectorAll(".explore-content .tab-menu .btn-tab").forEach((b) => {
                if (b === btn) {
                    b.setAttribute("aria-current", "page");
                } else {
                    b.removeAttribute("aria-current");
                }
            });
            render();
        });
    });

    // 장르 버튼 (다중 선택 토글)
    document.querySelectorAll("[data-genre]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const genre = btn.dataset.genre;
            const isPressed = btn.getAttribute("aria-pressed") === "true";

            if (isPressed) {
                state.genres = state.genres.filter((g) => g !== genre);
                btn.setAttribute("aria-pressed", "false");
            } else {
                state.genres.push(genre);
                btn.setAttribute("aria-pressed", "true");
            }
            render();
        });
    });

    // 국가 버튼 (다중 선택 토글)
    document.querySelectorAll("[data-country]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const country = btn.dataset.country;
            const isPressed = btn.getAttribute("aria-pressed") === "true";

            if (isPressed) {
                state.countries = state.countries.filter((c) => c !== country);
                btn.setAttribute("aria-pressed", "false");
            } else {
                state.countries.push(country);
                btn.setAttribute("aria-pressed", "true");
            }
            render();
        });
    });

    // 정렬 드롭다운
    if (sortSelect) {
        sortSelect.addEventListener("change", (e) => {
            state.sort = e.target.value;
            render();
        });
    }

    // 필터 초기화 버튼
    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            state.search = "";
            state.platform = "all";
            state.type = "all";
            state.genres = [];
            state.countries = [];
            state.sort = "default";

            if (searchInput) searchInput.value = "";
            if (sortSelect) sortSelect.value = "default";

            // 모든 칩 버튼 해제
            document.querySelectorAll("[data-genre], [data-country]").forEach((btn) => {
                btn.setAttribute("aria-pressed", "false");
            });

            render();
        });
    }
}

// 6. 조건에 맞게 필터링 + 정렬 후 화면에 그리기
function render() {
    let filtered = allContents.filter((item) => {
        // 1) 검색어 필터 (제목, 원제, 영문 제목, 키워드)
        if (state.search) {
            const keywordMatch = (item.keyword || []).some((k) =>
                k.toLowerCase().includes(state.search)
            );
            const titleMatch =
                (item.title || "").toLowerCase().includes(state.search) ||
                (item.originalTitle || "").toLowerCase().includes(state.search) ||
                (item.englishTitle || "").toLowerCase().includes(state.search);

            if (!titleMatch && !keywordMatch) return false;
        }

        // 2) OTT 필터
        if (state.platform !== "all") {
            if (!item.platform || !item.platform.includes(state.platform)) {
                return false;
            }
        }

        // 3) 작품 유형(탭) 필터
        if (state.type !== "all") {
            if (!item.type || !item.type.includes(state.type)) {
                return false;
            }
        }

        // 4) 장르 필터 (선택한 장르 중 하나라도 포함되면 통과)
        if (state.genres.length > 0) {
            const hasGenre = item.genre && item.genre.some((g) => state.genres.includes(g));
            if (!hasGenre) return false;
        }

        // 5) 국가 필터
        if (state.countries.length > 0) {
            const hasCountry = item.country && item.country.some((c) => state.countries.includes(c));
            if (!hasCountry) return false;
        }

        return true;
    });

    // 정렬 적용
    if (state.sort === "rating") {
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (state.sort === "latest") {
        filtered.sort((a, b) => (b.releaseDate || "").localeCompare(a.releaseDate || ""));
    }

    // 화면에 HTML 렌더링
    if (filtered.length === 0) {
        posterListEl.innerHTML = `<p class="empty-message">조건에 맞는 작품이 없습니다.</p>`;
        return;
    }

    posterListEl.innerHTML = filtered
        .map(
            (item) => `
            <a href="./detail.html?id=${item.id}" class="card-movie">
                <img
                    src="${getPosterSrc(item.poster)}"
                    alt="${item.title}"
                    class="img-poster"
                    loading="lazy"
                >
                <strong class="title-card">${item.title}</strong>
                <span class="text-platform">${item.releaseYear || ""}</span>
            </a>
        `
        )
        .join("");
}

init();