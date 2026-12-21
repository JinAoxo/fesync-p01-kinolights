/*
 * 예정작 & 신작 목록 출력
 * - 마크업: 각 HTML의 <template> (tpl-timeline-item, tpl-card-movie, tpl-empty)
 * - 데이터: assets/data/upcoming.json 의 "upcoming" 목록
 *   isEnding(종료 예정작), isUpcoming(공개 예정작), isNew(신작) 값이 true인 작품만 해당 페이지에 출력
 * - JS는 템플릿을 복제해서 JSON 값만 채워 넣습니다.
 * - 사용: <ol class="list-timeline" data-upcoming="end"></ol>
 *   end: 종료 예정작 (upcoming.html) / open: 공개 예정작 (upcoming-open.html) / new: 신작 (upcoming-new.html)
 * Live Server처럼 http로 열어야 동작합니다. 파일로 직접 열면 fetch가 차단됩니다.
 */

// 경로 기준: user/pages/*.html
var UPCOMING_DATA_URL = "../../assets/data/upcoming.json";
var PLATFORM_ICON_PATH = "../../assets/images/common/platform/icon-platform-";
var POSTER_PATH = "../../assets/images/user/poster/";

// 기준 날짜 (고정): 포트폴리오·프로토타입용으로 데이터를 계속 갱신할 수 없어 실제 오늘 대신 이 날짜를 "오늘"로 계산
// 데이터 날짜를 바꿀 때 이 값도 함께 맞춰 주세요. (형식: YYYY-MM-DD)
var BASE_DATE = "2026-12-21";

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

// 탭별 설정: 구분 항목(true/false), 기준 날짜 항목, 정렬 순서, 상태 문구 (오늘 기준 날짜 차이별)
var UPCOMING_TYPES = {
	end: {
		flagKey: "isEnding",
		dateKey: "endDate",
		order: "asc",
		labels: { 0: "오늘 종료", 1: "내일 종료" },
		defaultLabel: "종료 예정"
	},
	open: {
		flagKey: "isUpcoming",
		dateKey: "openDate",
		order: "asc",
		labels: { 0: "오늘 공개", 1: "내일 공개" },
		defaultLabel: "공개 예정"
	},
	new: {
		flagKey: "isNew",
		dateKey: "openDate",
		order: "desc",
		labels: { 0: "오늘 공개", "-1": "어제 공개" },
		defaultLabel: "신규 공개"
	}
};

document.addEventListener("DOMContentLoaded", function () {
	var list = document.querySelector("[data-upcoming]");

	if (!list) {
		return;
	}

	var type = list.dataset.upcoming;
	var setting = UPCOMING_TYPES[type];

	fetch(UPCOMING_DATA_URL)
		.then(function (response) {
			if (!response.ok) {
				throw new Error(response.status);
			}

			return response.json();
		})
		.then(function (data) {
			// 현재 페이지 구분 값이 true인 작품만 사용
			var items = data.upcoming.filter(function (item) {
				return item[setting.flagKey] === true;
			});

			if (items.length === 0) {
				showMessage(list, "등록된 작품이 없습니다.");
				return;
			}

			groupByDate(items, setting).forEach(function (group) {
				list.appendChild(createGroup(group, setting));
			});
		})
		.catch(function (error) {
			console.error("Upcoming Error:", error);
			showMessage(list, "작품 정보를 불러오지 못했습니다.");
		});
});

// 날짜별로 묶고 정렬
function groupByDate(items, setting) {
	var groups = [];

	items.forEach(function (item) {
		var date = item[setting.dateKey];
		var group = groups.find(function (g) {
			return g.date === date;
		});

		if (!group) {
			group = { date: date, items: [] };
			groups.push(group);
		}

		group.items.push(item);
	});

	groups.sort(function (a, b) {
		var result = a.date < b.date ? -1 : 1;
		return setting.order === "desc" ? -result : result;
	});

	return groups;
}

// 템플릿 복제
function cloneTemplate(id) {
	return document.getElementById(id).content.cloneNode(true);
}

// 타임라인 날짜 그룹: tpl-timeline-item
function createGroup(group, setting) {
	var node = cloneTemplate("tpl-timeline-item");
	var parts = group.date.split("-");
	var time = node.querySelector(".title-date time");
	var posterList = node.querySelector(".list-poster");

	time.setAttribute("datetime", group.date);
	time.textContent = parts[1] + "." + parts[2];
	node.querySelector(".text-status").textContent = setting.labels[getDayDiff(group.date)] || setting.defaultLabel;
	node.querySelector(".text-count").textContent = group.items.length + "개 작품";

	group.items.forEach(function (item) {
		posterList.appendChild(createCard(item));
	});

	return node;
}

// 작품 카드: tpl-card-movie
function createCard(item) {
	var node = cloneTemplate("tpl-card-movie");
	var poster = node.querySelector(".img-poster img");
	var platformIcon = node.querySelector(".text-platform img");

	// 이미지 추가 예정: poster 값이 없으면 이미지를 지우고 빈 포스터 자리만 남김
	if (item.poster) {
		poster.src = POSTER_PATH + item.poster;
	} else {
		poster.remove();
	}

	node.querySelector(".title-card").textContent = item.title;
	var rating = node.querySelector(".text-rating");
	rating.classList.add(getRatingClass(item.rating));
	rating.querySelector(".text-score").textContent =
		item.rating === null ? "-" : item.rating.toFixed(1) + "%";
	node.querySelector(".text-genre").textContent = item.genre;
	platformIcon.src = PLATFORM_ICON_PATH + item.platform + ".svg";
	node.querySelector(".text-platform .text-name").textContent = PLATFORM_NAMES[item.platform] || item.platform;

	return node;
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

// 기준 날짜(BASE_DATE)와의 날짜 차이 (0: 오늘, 1: 내일, -1: 어제)
function getDayDiff(dateText) {
	return Math.round((toDate(dateText) - toDate(BASE_DATE)) / (1000 * 60 * 60 * 24));
}

// "YYYY-MM-DD" 문자열을 Date로 변환
function toDate(dateText) {
	var parts = dateText.split("-");
	return new Date(parts[0], parts[1] - 1, parts[2]);
}

// 안내 문구 (데이터 없음, 불러오기 실패): tpl-empty
function showMessage(list, message) {
	var node = cloneTemplate("tpl-empty");

	node.querySelector(".text-empty").textContent = message;
	list.appendChild(node);
}
