/*
 * 메인 페이지 슬라이드 (.slide-card)
 * - 구독 OTT 랭킹(.slide-ranking), 구독 OTT 독점 콘텐츠(.slide-exclusive), 종료 & 공개 예정작(.slide-upcoming), 키노라이츠 컬렉션(.slide-collection)
 * 포스터 목록 6개 (.card-list-poster, 모바일에서는 CSS 가로 스크롤)
 * - 오늘 이거 볼까요, 평가가 갈리는 콘텐츠, 신작 콘텐츠: 조건에 맞는 작품을 랜덤으로 출력
 * 공통
 * - 마크업: index.html의 숨긴 틀 <div class="wrap-template" hidden> 안 카드를 복제해서 값만 채웁니다.
 * - 데이터: assets/data/rankings.json (전체 랭킹 순위), assets/data/contents.json (작품 정보),
 *   assets/data/collections.json (컬렉션 이름, 작품 번호)
 * - 이미지: 첫 번째 스틸컷(media.images) + 작품 제목 로고(titleLogo)
 * - 플러그인: assets/plugins/slick (jQuery 필요: assets/plugins/jquery)
 * Live Server처럼 http로 열어야 동작합니다. 파일로 직접 열면 fetch가 차단됩니다.
 */

// 경로 기준: user/index.html
var RANKINGS_DATA_URL = "../assets/data/rankings.json";
var CONTENTS_DATA_URL = "../assets/data/contents.json";
var COLLECTIONS_DATA_URL = "../assets/data/collections.json";
var BASE_DATE = "2026-12-22"; // 기준 날짜 (고정): upcoming.js와 같은 값
var COMMON_IMAGE_PATH = "../assets/images/common/";
var RANKING_ICON_PATH = "../assets/images/user/icons/icon-ranking-";
var CONTENT_LIMIT = 9; // 독점 콘텐츠, 종료 & 공개 예정작에 보여줄 작품 개수
var RANKING_LIMIT = 9; // 보여줄 순위 개수 (숫자 이미지 icon-ranking-1 ~ 9)
var COLLECTION_LIMIT = 8; // 보여줄 컬렉션 개수 (PC: 4개씩 2번)
var COLLECTION_WORK_LIMIT = 3; // 컬렉션 카드 하나에 보여줄 작품 개수 (작품 상세와 같은 값)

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

var POSTER_LIMIT = 6; // 포스터 목록에 보여줄 작품 개수

// 포스터 목록별 작품 조건 (data-poster 값)
var POSTER_FILTERS = {
	today: function () {
		return true;
	},
	// 평가가 갈리는 콘텐츠: 평점 노랑 구간
	mixed: function (item) {
		return getRatingClass(item.rating) === "rating-mid";
	},
	new: function (item) {
		return item.isNew;
	}
};

// 종료 & 공개 예정작 탭별 설정: 구분 항목(true/false), 날짜 항목, 배지 문구
var UPCOMING_TYPES = {
	end: { flagKey: "isEnding", dateKey: "endDate", label: "종료" },
	open: { flagKey: "isUpcoming", dateKey: "openDate", label: "공개" }
};

document.addEventListener("DOMContentLoaded", function () {
	fetchJson(CONTENTS_DATA_URL)
		.then(function (contentData) {
			var contents = contentData.contents;

			startExclusive(contents);
			startUpcoming(contents);
			startPosters(contents);

			return fetchJson(RANKINGS_DATA_URL).then(function (rankingData) {
				showSlide(".slide-ranking", getRankingCards(rankingData.rankings.all, contents), "랭킹을 준비 중입니다.");

				return fetchJson(COLLECTIONS_DATA_URL).then(function (collectionData) {
					showSlide(
						".slide-collection",
						getCollectionCards(collectionData.collections, contents),
						"컬렉션을 준비 중입니다.",
						4
					);
				});
			});
		})
		.catch(function (error) {
			console.error("Main Error:", error);

			document.querySelectorAll(".slide-card:empty, .card-list-poster:empty").forEach(function (list) {
				setMessage(list, "작품 정보를 불러오지 못했습니다.");
			});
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

/* ===== 구독 OTT 랭킹 ===== */

// 전체 랭킹 1 ~ 9위 카드 목록
function getRankingCards(rankings, contents) {
	var cards = [];

	rankings.slice(0, RANKING_LIMIT).forEach(function (ranking, index) {
		var content = contents.find(function (item) {
			return item.id === ranking.contentId;
		});

		if (content) {
			cards.push(createRankingCard(content, index + 1));
		}
	});

	return cards;
}

// 랭킹 카드: 틀 .card-ranking
function createRankingCard(content, number) {
	var node = document.querySelector(".wrap-template .card-ranking").cloneNode(true);
	var still = node.querySelector(".img-still");
	var logo = node.querySelector(".img-title");
	var rankingIcon = node.querySelector(".ranking-num img");
	var platformIcon = node.querySelector(".card-ott-badge img");
	var platform = content.platform[0];

	// 누르면 해당 작품의 상세 페이지로 이동 (user/js/detail.js가 주소의 id로 작품을 찾음)
	node.querySelectorAll("a").forEach(function (link) {
		link.href = "pages/detail.html?id=" + content.id;
	});

	rankingIcon.src = RANKING_ICON_PATH + number + ".svg";
	rankingIcon.alt = number + "위";

	// 스틸컷이 없으면 기본 이미지
	if (content.media.images.length > 0) {
		still.src = getImageUrl("still", content.media.images[0]);
	}

	// 제목 로고가 없으면 로고를 삭제하고 작품 제목은 스틸컷의 대체 텍스트로 제공
	if (content.titleLogo) {
		logo.src = getImageUrl("title-logo", content.titleLogo);
		logo.alt = content.title;
	} else {
		logo.remove();
		still.alt = content.title;
	}

	// 바로 볼 수 있는 OTT가 있으면 바로보기, 없으면 찜하기 (로고는 틀의 박스오피스 아이콘 유지)
	if (platform) {
		platformIcon.src = COMMON_IMAGE_PATH + "platform/icon-platform-" + platform + ".svg";
		platformIcon.alt = PLATFORM_NAMES[platform] || platform;
		node.querySelector(".btn-wish").remove();
	} else {
		node.querySelector(".btn-watch").remove();
	}

	return node;
}

/* ===== 구독 OTT 독점 콘텐츠 ===== */

function startExclusive(contents) {
	startTabs("[data-platform]", function (button) {
		var platform = button.dataset.platform;
		// 독점: 볼 수 있는 OTT가 선택한 OTT 하나뿐인 작품
		var items = contents.filter(function (item) {
			return item.platform.length === 1 && item.platform[0] === platform;
		});

		showSlide(".slide-exclusive", getContentCards(items), PLATFORM_NAMES[platform] + " 독점 콘텐츠를 준비 중입니다.");
	});
}

/* ===== 종료 & 공개 예정작 ===== */

function startUpcoming(contents) {
	startTabs("[data-upcoming]", function (button) {
		var setting = UPCOMING_TYPES[button.dataset.upcoming];
		// 날짜가 있는 작품을 가까운 날짜순으로 정렬
		var items = contents
			.filter(function (item) {
				return item[setting.flagKey] && item[setting.dateKey];
			})
			.sort(function (a, b) {
				return a[setting.dateKey].localeCompare(b[setting.dateKey]);
			});

		showSlide(".slide-upcoming", getContentCards(items, setting), setting.label + " 예정작을 준비 중입니다.");
	});
}

/* ===== 독점 콘텐츠, 종료 & 공개 예정작 공통 ===== */

// 탭 버튼: 누르면 선택 표시를 바꾸고 목록 출력, 처음에는 is-active 탭 출력
function startTabs(selector, showList) {
	var buttons = document.querySelectorAll(selector);

	buttons.forEach(function (button) {
		button.addEventListener("click", function () {
			buttons.forEach(function (item) {
				item.classList.toggle("is-active", item === button);
				item.setAttribute("aria-selected", item === button);
			});

			showList(button);
		});

		if (button.classList.contains("is-active")) {
			showList(button);
		}
	});
}

// 스틸컷이 있는 작품만 앞에서부터 9개
function getContentCards(items, setting) {
	return items
		.filter(function (item) {
			return item.media.images.length > 0;
		})
		.slice(0, CONTENT_LIMIT)
		.map(function (item) {
			return createContentCard(item, setting);
		});
}

// 작품 카드: 틀 .card-content
function createContentCard(content, setting) {
	var node = document.querySelector(".wrap-template .card-content").cloneNode(true);
	var platformIcon = node.querySelector(".card-ott-badge img");
	var logo = node.querySelector(".img-title");
	var type = content.type.includes("영화") ? "영화" : content.type[0];
	var platform = content.platform[0];

	node.querySelector("a").href = "pages/detail.html?id=" + content.id;
	node.querySelector(".img-still").src = getImageUrl("still", content.media.images[0]);
	platformIcon.src = COMMON_IMAGE_PATH + "platform/icon-platform-" + platform + ".svg";
	platformIcon.alt = PLATFORM_NAMES[platform] || platform;

	// 제목 로고가 없으면 제목 글자로 표시
	if (content.titleLogo) {
		logo.src = getImageUrl("title-logo", content.titleLogo);
		logo.alt = content.title;
	} else {
		node.querySelector(".card-title").textContent = content.title;
	}

	setRating(node.querySelector(".card-score"), content.rating);

	// 연도 · 유형 · 장르 (값이 없는 항목은 제외)
	node.querySelector(".card-meta").textContent = [content.releaseYear, type, content.genre.join(", ")]
		.filter(Boolean)
		.join(" · ");

	if (setting) {
		node.classList.add("has-date");
		node.querySelector(".badge-date").textContent = getDateLabel(content[setting.dateKey], setting.label);
	} else {
		node.querySelector(".badge-date").remove();
	}

	return node;
}

// 날짜 배지 문구: 오늘 종료, 내일 종료, D-2
function getDateLabel(date, label) {
	var dayDiff = Math.round((new Date(date) - new Date(BASE_DATE)) / (1000 * 60 * 60 * 24));

	if (dayDiff === 0) {
		return "오늘 " + label;
	}

	return dayDiff === 1 ? "내일 " + label : "D-" + dayDiff;
}

// 평점 글자와 색상
function setRating(score, rating) {
	score.classList.add(getRatingClass(rating));
	score.querySelector(".text-score").textContent = rating === null ? "-" : rating.toFixed(1) + "%";
}

// 평점 구간별 클래스 (데이터 없음: 그레이 / 33.3% 미만: 빨강 / 33.3% 이상: 노랑 / 66.6% 이상: 초록)
function getRatingClass(rating) {
	if (rating === null) {
		return "rating-none";
	}

	if (rating >= 66.6) {
		return "rating-high";
	}

	return rating >= 33.3 ? "rating-mid" : "rating-low";
}

/* ===== 포스터 목록 6개: 오늘 이거 볼까요, 평가가 갈리는 콘텐츠, 신작 콘텐츠 ===== */

function startPosters(contents) {
	document.querySelectorAll("[data-poster]").forEach(function (list) {
		// 볼 수 있는 OTT가 있는 작품 중 섹션 조건에 맞는 작품
		var items = contents.filter(function (item) {
			return item.poster && item.platform.length > 0 && POSTER_FILTERS[list.dataset.poster](item);
		});

		shuffle(items)
			.slice(0, POSTER_LIMIT)
			.forEach(function (item) {
				list.appendChild(createPosterCard(item));
			});
	});
}

// 순서를 랜덤으로 섞기 (새로고침할 때마다 다른 작품)
function shuffle(items) {
	for (var i = items.length - 1; i > 0; i--) {
		var target = Math.floor(Math.random() * (i + 1));
		var temp = items[i];

		items[i] = items[target];
		items[target] = temp;
	}

	return items;
}

// 포스터 카드: 틀 .card-poster
function createPosterCard(content) {
	var node = document.querySelector(".wrap-template .card-poster").cloneNode(true);
	var platformIcon = node.querySelector(".card-ott-badge img");
	var platform = content.platform[0];

	node.querySelector("a").href = "pages/detail.html?id=" + content.id;
	node.querySelector(".img-poster").src = getImageUrl("poster", content.poster);
	platformIcon.src = COMMON_IMAGE_PATH + "platform/icon-platform-" + platform + ".svg";
	platformIcon.alt = PLATFORM_NAMES[platform] || platform;
	node.querySelector(".card-title").textContent = content.title;
	setRating(node.querySelector(".card-score"), content.rating);

	return node;
}

/* ===== 키노라이츠 컬렉션 ===== */

// 앞에서부터 8개
function getCollectionCards(collections, contents) {
	return collections.slice(0, COLLECTION_LIMIT).map(function (collection) {
		return createCollectionCard(collection, contents);
	});
}

// 컬렉션 카드: 틀 .card-collection
function createCollectionCard(collection, contents) {
	var node = document.querySelector(".wrap-template .card-collection").cloneNode(true);
	var workList = node.querySelector(".list-work");
	var works = collection.contentIds
		.map(function (id) {
			return contents.find(function (item) {
				return item.id === id;
			});
		})
		.filter(Boolean);

	// 대표 이미지: 첫 번째 작품의 배경 이미지 (컬렉션 페이지와 같은 이미지)
	if (works.length > 0 && works[0].backdrop) {
		node.querySelector(".img-cover img").src = getImageUrl("still", works[0].backdrop);
	}

	node.querySelector(".title-collection").textContent = collection.title;
	node.querySelector(".text-count").textContent = collection.contentIds.length;

	works.slice(0, COLLECTION_WORK_LIMIT).forEach(function (work) {
		workList.appendChild(createWork(work));
	});

	return node;
}

// 컬렉션 안 작품: 틀 .card-work
function createWork(work) {
	var node = document.querySelector(".wrap-template .card-work").cloneNode(true);

	node.querySelector("a").href = "pages/detail.html?id=" + work.id;

	// 포스터가 없으면 기본 이미지
	if (work.poster) {
		node.querySelector("img").src = getImageUrl("poster", work.poster);
	}

	node.querySelector(".text-name").textContent = work.title;
	setRating(node.querySelector(".text-rating"), work.rating);

	return node;
}

/* ===== 공통 ===== */

// 이미지 주소: http로 시작하면 그대로, 파일명이면 폴더 경로를 붙임
function getImageUrl(folder, image) {
	return image.startsWith("http") ? image : COMMON_IMAGE_PATH + folder + "/" + image;
}

// 안내 문구 (작품 없음, 불러오기 실패): 목록 바로 아래 .text-empty
function setMessage(list, message) {
	list.parentElement.querySelector(".text-empty").textContent = message;
}

// 카드 목록을 슬라이드로 출력 (탭을 바꾸면 이전 슬라이드를 해제하고 다시 시작)
// count: PC에서 한 번에 보여주고 넘기는 카드 개수 (생략하면 3개)
function showSlide(selector, cards, emptyMessage, count) {
	var list = document.querySelector(selector);
	var $list = $(list);

	if ($list.hasClass("slick-initialized")) {
		$list.slick("unslick");
	}

	list.textContent = "";
	cards.forEach(function (card) {
		list.appendChild(card);
	});

	setMessage(list, cards.length === 0 ? emptyMessage : "");

	if (cards.length > 0) {
		startSlide($list, count || 3);
	}
}

// 화면 밖 카드의 링크와 버튼은 Tab 키로 이동하지 않도록 제외
function setSlideFocus($slide) {
	$slide.off("init afterChange breakpoint").on("init afterChange breakpoint", function () {
		$slide.find(".slick-slide").each(function () {
			var isActive = $(this).hasClass("slick-active");

			$(this)
				.find("a, button")
				.attr("tabindex", isActive ? 0 : -1);
		});
	});
}

// 슬라이드 시작 (slick)
function startSlide($slide, count) {
	var tabletCount = count > 3 ? 2 : count;

	setSlideFocus($slide);

	$slide.slick({
		rows: 0, // 0: 카드(li)를 div로 한 번 더 감싸지 않음
		infinite: true, // 마지막 다음은 처음, 처음 이전은 마지막으로 이어짐
		slidesToShow: count,
		slidesToScroll: count,
		prevArrow: '<button type="button" class="btn-slide btn-prev"><span class="sr-only">이전 목록 보기</span></button>',
		nextArrow: '<button type="button" class="btn-slide btn-next"><span class="sr-only">다음 목록 보기</span></button>',
		responsive: [
			{
				breakpoint: 1024,
				settings: {
					slidesToShow: tabletCount, // 태블릿: 4개씩 보여주는 컬렉션은 2개씩
					slidesToScroll: tabletCount
				}
			},
			{
				breakpoint: 768,
				settings: {
					arrows: false, // 모바일: 화살표 없이 밀어서 이동
					slidesToShow: 1,
					slidesToScroll: 1
				}
			}
		]
	});
}
