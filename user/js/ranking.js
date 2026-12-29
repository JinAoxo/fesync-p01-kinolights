/*
 * 랭킹 목록 출력
 * - 마크업: ranking.html의 숨긴 틀 <div class="wrap-template" hidden> 안 .ranking-item을 복제해서 값만 채웁니다.
 * - 데이터: assets/data/rankings.json (카테고리별 순위), assets/data/contents.json (작품 정보)
 *   rankings.json에는 작품 번호(contentId)와 순위 변동(change)만 있고, 적힌 순서가 순위입니다.
 *   포스터, 평점, OTT는 contents.json에서 같은 번호(id)의 작품을 찾아 사용합니다.
 * - 카테고리: 사이드바 버튼의 data-ranking 값 = rankings.json의 카테고리 이름
 *   OTT 카테고리에 데이터가 없으면 전체 랭킹(all)에서 그 OTT 작품만 골라 1위부터 다시 번호를 매깁니다.
 * Live Server처럼 http로 열어야 동작합니다. 파일로 직접 열면 fetch가 차단됩니다.
 */

// 경로 기준: user/pages/*.html
var RANKINGS_DATA_URL = "../../assets/data/rankings.json";
var CONTENTS_DATA_URL = "../../assets/data/contents.json";
var PLATFORM_ICON_PATH = "../../assets/images/common/platform/icon-platform-";
var POSTER_PATH = "../../assets/images/common/poster/";
var POSTER_EMPTY = "img-poster-empty.svg"; // 포스터가 없을 때 보여주는 기본 이미지 (포스터 준비 중)

// OTT 플랫폼 이름 (JSON의 platform 값 → 화면 표시 이름)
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

document.addEventListener("DOMContentLoaded", function () {
	var list = document.querySelector(".ranking-list ol");
	var buttons = document.querySelectorAll("[data-ranking]");

	if (!list) {
		return;
	}

	fetchJson(RANKINGS_DATA_URL)
		.then(function (rankingData) {
			return fetchJson(CONTENTS_DATA_URL).then(function (contentData) {
				showRanking(list, rankingData.rankings, contentData.contents, "all");

				buttons.forEach(function (button) {
					button.addEventListener("click", function () {
						selectButton(buttons, button);
						showRanking(list, rankingData.rankings, contentData.contents, button.dataset.ranking);
					});
				});
			});
		})
		.catch(function (error) {
			console.error("Ranking Error:", error);
			showMessage("랭킹 정보를 불러오지 못했습니다.");
		});
});

function fetchJson(url) {
	return fetch(url).then(function (response) {
		if (!response.ok) {
			throw new Error(response.status);
		}

		return response.json();
	});
}

// 선택한 카테고리 버튼 표시
function selectButton(buttons, selectedButton) {
	buttons.forEach(function (button) {
		var isSelected = button === selectedButton;

		button.setAttribute("aria-pressed", isSelected);
		button.parentElement.classList.toggle("selected", isSelected);
	});
}

// 카테고리 랭킹 출력
function showRanking(list, rankings, contents, category) {
	var items = getItems(rankings, contents, category);

	list.textContent = "";
	showNoData(items.length === 0, category);

	items.forEach(function (item, index) {
		list.appendChild(createCard(item.content, index + 1, item.change, category));
	});
}

// 카테고리에 보여줄 작품 목록 (순위 정보 + 작품 정보)
function getItems(rankings, contents, category) {
	// OTT 카테고리에 데이터가 없으면 전체 랭킹에서 골라서 사용
	var isFiltered = rankings[category].length === 0 && category in PLATFORM_NAMES;
	var items = [];

	(isFiltered ? rankings.all : rankings[category]).forEach(function (ranking) {
		var content = contents.find(function (item) {
			return item.id === ranking.contentId;
		});

		// contents.json에 없는 작품, 선택한 OTT에 없는 작품은 건너뜀
		if (!content || (isFiltered && !content.platform.includes(category))) {
			return;
		}

		// 골라낸 목록은 순위를 다시 매기므로 전체 랭킹의 순위 변동을 표시하지 않음 (undefined)
		items.push({ content: content, change: isFiltered ? undefined : ranking.change });
	});

	return items;
}

// 영화 카드: 틀 .ranking-item
function createCard(content, number, change, category) {
	var node = document.querySelector(".wrap-template .ranking-item").cloneNode(true);
	var poster = node.querySelector(".ranking-image");
	var platformIcon = node.querySelector(".ranking-platform");
	var rating = node.querySelector(".ranking-rating");
	// OTT 카테고리에서는 선택한 OTT, 그 외에는 작품의 첫 번째 OTT
	var platform = content.platform.includes(category) ? category : content.platform[0];

	// 누르면 해당 작품의 상세 페이지로 이동 (user/js/detail.js가 주소의 id로 작품을 찾음)
	node.querySelector("a").href = "detail.html?id=" + content.id;

	poster.src = getPosterUrl(content.poster);
	node.querySelector(".ranking-title").textContent = content.title;
	node.querySelector(".ranking-number").textContent = number;
	setChange(node.querySelector(".ranking-change"), change);

	// OTT 로고는 하나만 표시, OTT 정보가 없으면 로고 삭제
	if (platform) {
		platformIcon.src = PLATFORM_ICON_PATH + platform + ".svg";
		platformIcon.alt = PLATFORM_NAMES[platform] || platform;
	} else {
		platformIcon.remove();
	}

	rating.classList.add(getRatingClass(content.rating));
	rating.querySelector(".text-score").textContent = content.rating === null ? "-" : content.rating.toFixed(1) + "%";

	return node;
}

// 포스터 주소: 값이 없으면 기본 이미지, http로 시작하면 그대로, 파일명이면 폴더 경로를 붙임
function getPosterUrl(poster) {
	if (!poster) {
		return POSTER_PATH + POSTER_EMPTY;
	}

	return poster.startsWith("http") ? poster : POSTER_PATH + poster;
}

// 순위 변동 (양수: 상승 / 음수: 하락 / 0: 유지 / null: 새로 진입 / undefined: 표시 안 함)
function setChange(element, change) {
	if (change === undefined) {
		element.remove();
	} else if (change === null) {
		element.textContent = "NEW";
	} else if (change > 0) {
		element.textContent = "▲ " + change;
		element.classList.add("up");
	} else if (change < 0) {
		element.textContent = "▼ " + Math.abs(change);
		element.classList.add("down");
	} else {
		element.textContent = "-";
	}
}

// 평점 구간별 클래스 (데이터 없음: 그레이 / 33.3% 미만: 빨강 / 33.3% 이상: 노랑 / 66.6% 이상: 초록)
function getRatingClass(rating) {
	if (rating === null) {
		return "rating-none";
	}

	if (rating >= 66.6) {
		return "rating-high";
	}

	if (rating >= 33.3) {
		return "rating-mid";
	}

	return "rating-low";
}

// 데이터 없음 안내 (.no-data): 선택한 버튼 이름을 넣어서 표시
function showNoData(isEmpty, category) {
	var noData = document.querySelector(".ranking-list .no-data");

	noData.querySelector(".no-data-name").textContent = document
		.querySelector('[data-ranking="' + category + '"]')
		.textContent.trim();
	noData.hidden = !isEmpty;
}

// 안내 문구 (불러오기 실패)
function showMessage(message) {
	document.querySelector(".ranking-list .text-empty").textContent = message;
}
