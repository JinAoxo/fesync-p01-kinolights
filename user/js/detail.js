/*
 * 작품 상세 출력
 * - 주소: detail.html?id=작품번호 (번호가 없으면 DEFAULT_ID 작품 표시)
 * - 데이터: assets/data/contents.json (작품), assets/data/reviews.json (리뷰)
 * - 마크업: detail.html / 반복되는 항목은 숨긴 틀 <div class="wrap-template" hidden> 안의 요소를 복제해서 값만 채웁니다.
 * - HTML에서 영역이나 틀을 주석 처리하면 그 부분만 건너뛰고 나머지를 출력합니다. (find, addItem 함수)
 * - 팝업 열기·닫기는 user/js/common.js에서 처리합니다.
 * Live Server처럼 http로 열어야 동작합니다. 파일로 직접 열면 fetch가 차단됩니다.
 */

// 경로 기준: user/pages/*.html
var CONTENTS_DATA_URL = "../../assets/data/contents.json";
var REVIEWS_DATA_URL = "../../assets/data/reviews.json";
var IMAGE_PATH = "../../assets/images/common/";
var POSTER_EMPTY = "img-poster-empty.svg"; // 포스터가 없을 때 보여주는 기본 이미지

var DEFAULT_ID = 76722; // 주소에 작품 번호가 없을 때 보여줄 작품 (탑건: 매버릭)
var BASE_DATE = "2026-12-22"; // 기준 날짜 (고정): upcoming.js와 같은 값

var REVIEW_LIMIT = 4; // 보여줄 리뷰 개수
var COLLECTION_WORK_LIMIT = 3; // 컬렉션 카드에 보여줄 작품 개수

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

// 관람 등급 (JSON 값 → 배지, 전체 이름, 시청 주의 가이드 표시)
var AGE_RATINGS = {
	all: { badge: "ALL", name: "전체관람가", level: "전체" },
	12: { badge: "12+", name: "12세이상관람가", level: "12세" },
	15: { badge: "15+", name: "15세이상관람가", level: "15세" },
	19: { badge: "19+", name: "청소년관람불가", level: "19세" }
};

document.addEventListener("DOMContentLoaded", function () {
	var page = document.querySelector(".page-detail");

	if (!page) {
		return;
	}

	fetchJson(CONTENTS_DATA_URL)
		.then(function (data) {
			var id = Number(new URLSearchParams(window.location.search).get("id")) || DEFAULT_ID;
			var content = data.contents.find(function (item) {
				return item.id === id;
			});

			if (!content) {
				showPageMessage(page, "작품을 찾을 수 없습니다.");
				return;
			}

			document.title = content.title + " | 키노라이츠";
			fillAreas(page, content, data.contents);

			find(page, ".wrap-detail").hidden = false;
		})
		.catch(function (error) {
			console.error("Detail Error:", error);
			showPageMessage(page, "작품 정보를 불러오지 못했습니다.");
		});
});

/* ===== 공통 함수 ===== */

function fetchJson(url) {
	return fetch(url).then(function (response) {
		if (!response.ok) {
			throw new Error(response.status);
		}

		return response.json();
	});
}

// 요소 찾기: HTML에서 주석 처리해 요소가 없으면 화면에 없는 빈 div를 대신 돌려줌
// (null에 값을 넣으면 오류로 전체 출력이 멈추므로, 빈 div에 넣고 지나가도록 처리)
function find(parent, selector) {
	return parent.querySelector(selector) || createMissing();
}

function createMissing() {
	var node = document.createElement("div");

	node.className = "is-missing";
	return node;
}

// 숨긴 틀(.wrap-template) 안의 요소를 찾아 복제
function cloneTemplate(selector) {
	return find(document, ".wrap-template " + selector).cloneNode(true);
}

// 목록에 항목 추가: 틀이 주석 처리된 항목은 추가하지 않음
function addItem(list, node) {
	if (!node.classList.contains("is-missing")) {
		list.appendChild(node);
	}
}

// 이미지 주소: http로 시작하면 그대로, 파일명이면 폴더 경로를 붙임
function getImageUrl(folder, value) {
	return value.startsWith("http") ? value : IMAGE_PATH + folder + "/" + value;
}

function getPosterUrl(content) {
	return getImageUrl("poster", content.poster || POSTER_EMPTY);
}

// 글자 채우기: 값이 없으면 요소를 숨김
function setText(element, text) {
	element.textContent = text || "";
	element.hidden = !text;
}

// "2026-12-22" → "2026.12.22"
function formatDate(date) {
	return date.split("-").join(".");
}

// 평점 표시 (숫자 + 구간별 색상 클래스)
function setRating(element, rating) {
	element.classList.add(getRatingClass(rating));
	find(element, ".text-score").textContent = rating === null ? "-" : rating.toFixed(1) + "%";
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

// 목록 안 안내 문구: 틀 .text-empty
function showEmpty(list, message) {
	var node = cloneTemplate(".text-empty");

	node.textContent = message;
	addItem(list, node);
}

// 페이지 전체 안내 문구
function showPageMessage(page, message) {
	find(page, ".wrap-detail").hidden = true;
	setText(find(page, ".text-message"), message);
}

/* ===== 영역별 출력 ===== */

// 영역을 하나씩 출력: 한 영역에서 오류가 나도 콘솔에만 남기고 다음 영역을 계속 출력
function fillAreas(page, content, contents) {
	var fillFunctions = [
		fillHero,
		fillInfo,
		fillModal,
		fillPeople,
		fillScore,
		initStar,
		fillGuide,
		fillWatch,
		fillMedia,
		fillCollection,
		loadReviews
	];

	fillFunctions.forEach(function (fill) {
		try {
			fill(page, content, contents);
		} catch (error) {
			console.error("Detail Error:", fill.name, error);
		}
	});
}

// 대표 영역
function fillHero(page, content) {
	var hero = find(page, ".area-hero");
	var backdrop = find(hero, ".img-backdrop img");
	var logo = find(hero, ".img-title");
	var title = find(hero, ".text-title");
	var star = find(hero, ".text-star");
	var age = AGE_RATINGS[content.ageRating];

	if (content.backdrop) {
		backdrop.src = getImageUrl("still", content.backdrop);
	} else {
		backdrop.hidden = true;
	}

	if (content.titleLogo) {
		logo.src = getImageUrl("title-logo", content.titleLogo);
		logo.alt = content.title;
		logo.hidden = false;
		title.hidden = true;
	} else {
		title.textContent = content.title;
	}

	setText(find(hero, ".text-age"), age && age.badge);
	setText(find(hero, ".text-year"), content.releaseYear);
	setText(find(hero, ".text-type"), content.type.join(", "));
	setText(find(hero, ".text-time"), content.runningTime && content.runningTime + "분");
	setText(find(hero, ".text-genre"), content.genre.join(", "));

	setRating(find(hero, ".text-rating"), content.rating);
	star.hidden = content.reviewScore === null;
	find(star, ".text-score").textContent = content.reviewScore === null ? "" : content.reviewScore.toFixed(1);
	setText(find(hero, ".text-count"), content.reviewCount && "(" + content.reviewCount.toLocaleString() + "건 리뷰)");
}

// 기본정보
function fillInfo(page, content) {
	var area = find(page, ".area-info");
	var list = find(area, ".list-keyword");

	find(area, ".text-synopsis").textContent = content.synopsis || "등록된 소개글이 없습니다.";

	content.keyword.forEach(function (keyword) {
		var node = cloneTemplate(".item-keyword");

		node.textContent = keyword;
		addItem(list, node);
	});

	list.hidden = content.keyword.length === 0;
}

// 상세정보 팝업
function fillModal(page, content) {
	var modal = find(page, ".modal");
	var age = AGE_RATINGS[content.ageRating];
	var values = {
		title: content.title,
		originalTitle: content.originalTitle,
		englishTitle: content.englishTitle,
		genre: content.genre.join(", "),
		releaseDate: content.releaseDate && formatDate(content.releaseDate),
		runningTime: content.runningTime && content.runningTime + "분",
		episodeCount: content.episodeCount && content.episodeCount + "부작",
		country: content.country.join(", "),
		ageRating: age && age.name
	};

	find(modal, ".img-poster img").src = getPosterUrl(content);
	find(modal, ".text-title").textContent = content.title;
	setText(find(modal, ".text-synopsis"), content.synopsis);

	modal.querySelectorAll("[data-info]").forEach(function (row) {
		var value = values[row.dataset.info];

		find(row, "dd").textContent = value || "";
		row.hidden = !value;
	});
}

// 출연진/제작진: 주연·조연은 출연진, 나머지는 제작진
function fillPeople(page, content) {
	var area = find(page, ".area-people");
	var castList = find(area, ".list-cast");
	var crewList = find(area, ".list-crew");

	content.people.forEach(function (person) {
		var isCast = person.role === "주연" || person.role === "조연";

		addItem(isCast ? castList : crewList, createPerson(person));
	});

	castList.hidden = castList.children.length === 0;
	crewList.hidden = crewList.children.length === 0;
	area.hidden = castList.hidden && crewList.hidden;
}

function createPerson(person) {
	var node = cloneTemplate(".card-person");
	var photo = find(node, ".img-person");
	var role = find(node, ".text-point");
	var character = find(node, ".text-character");

	if (person.photo) {
		find(photo, "img").src = getImageUrl("person", person.photo);
	} else {
		photo.textContent = person.name.charAt(0);
		photo.setAttribute("aria-hidden", "true");
	}

	find(node, ".text-name").textContent = person.name;
	find(node, ".btn-heart .sr-only").textContent = person.name + " 찜하기";

	// 조연은 배역만 표시하고, 배역이 없으면 역할을 표시
	setText(role, person.role === "조연" && person.character ? "" : person.role);
	setText(character, person.character && person.character.trim() + " 역");

	return node;
}

// 리뷰 평점, 해외 평점
function fillScore(page, content) {
	var list = find(page, ".list-score");
	var overseas = content.overseasRating || {};

	find(list, ".score-review .text-score").textContent = content.reviewScore ? content.reviewScore.toFixed(1) : "-";
	find(list, ".score-tomato .text-score").textContent = overseas.rottenTomatoes ? overseas.rottenTomatoes + "%" : "-";
	find(list, ".score-imdb .text-score").textContent = overseas.imdb ? overseas.imdb.toFixed(1) : "-";
}

// 별점 선택: 라디오 버튼을 고르면 첫 번째부터 고른 별까지 노랑으로 표시
function initStar(page) {
	var inputs = Array.from(page.querySelectorAll(".input-star"));

	inputs.forEach(function (input, index) {
		input.addEventListener("change", function () {
			markStars(inputs, index);
		});

		// 새로고침 후 브라우저가 이전 선택을 유지한 경우에도 맞춰서 표시
		if (input.checked) {
			markStars(inputs, index);
		}
	});
}

// 고른 순서(index)까지의 li에만 is-active 클래스 추가
function markStars(inputs, index) {
	inputs.forEach(function (input, i) {
		input.parentElement.classList.toggle("is-active", i <= index);
	});
}

// 리뷰 목록: contentId가 null인 리뷰는 모든 작품에 공통으로 표시
function loadReviews(page, content) {
	var list = find(page, ".list-review");

	fetchJson(REVIEWS_DATA_URL)
		.then(function (data) {
			var reviews = data.reviews.filter(function (review) {
				return review.contentId === null || review.contentId === content.id;
			});

			if (reviews.length === 0) {
				showEmpty(list, "아직 등록된 리뷰가 없습니다.");
				return;
			}

			reviews.slice(0, REVIEW_LIMIT).forEach(function (review) {
				addItem(list, createReview(review));
			});
		})
		.catch(function (error) {
			console.error("Review Error:", error);
			showEmpty(list, "리뷰를 불러오지 못했습니다.");
		});
}

function createReview(review) {
	var node = cloneTemplate(".card-review");
	var date = find(node, ".text-date");

	find(node, ".img-person").textContent = review.userName.charAt(0);
	find(node, ".text-name").textContent = review.userName;
	date.setAttribute("datetime", review.date);
	date.textContent = formatDate(review.date);
	find(node, ".text-score").textContent = review.score.toFixed(1);
	setText(find(node, ".title-review"), review.title);
	find(node, ".text-review").textContent = review.text;
	find(node, ".text-count").textContent = review.likeCount;

	return node;
}

// 시청 주의 가이드
function fillGuide(page, content) {
	var area = find(page, ".area-guide");
	var guide = content.contentGuide;
	var age = AGE_RATINGS[content.ageRating];
	var button = find(area, ".btn-spoiler");

	if (!guide) {
		return;
	}

	area.hidden = false;
	find(area, ".text-grade").hidden = !age;

	if (age) {
		find(area, ".text-age").textContent = age.badge;
		find(area, ".text-grade .text-name").textContent = age.name;
	}

	area.querySelectorAll("[data-guide]").forEach(function (row) {
		var value = guide[row.dataset.guide];

		row.hidden = !value;

		if (value) {
			find(row, ".bar-level").classList.add("level-" + value);
			find(row, ".text-level").textContent = AGE_RATINGS[value].level;
		}
	});

	find(area, ".box-reason").hidden = !guide.description;
	find(area, ".text-reason").textContent = guide.description || "";

	// 보기 버튼: 설명글 표시·숨김
	button.addEventListener("click", function () {
		var isOpen = button.getAttribute("aria-expanded") === "true";

		button.setAttribute("aria-expanded", String(!isOpen));
		button.textContent = isOpen ? "보기" : "숨기기";
		find(area, ".text-spoiler").hidden = !isOpen;
		find(area, ".text-reason").hidden = isOpen;
	});
}

// 보러가기: 이용 방식별 OTT 목록
function fillWatch(page, content) {
	var area = find(page, ".area-watch");
	var buttons = Array.from(area.querySelectorAll(".btn-offer"));
	var firstButton;

	// 이용 방식 버튼을 주석 처리한 경우: 구분 없이 OTT별로 하나씩 표시
	if (buttons.length === 0) {
		content.platform.forEach(function (platform) {
			var offer = content.offers.find(function (item) {
				return item.platform === platform;
			});

			if (offer) {
				addItem(find(area, ".list-watch"), createWatch(offer));
			}
		});
		return;
	}

	buttons.forEach(function (button) {
		var count = getOffers(content, button.dataset.offer).length;

		button.disabled = count === 0;
		find(button, ".text-count").textContent = count || "";
		button.addEventListener("click", function () {
			selectOffer(area, content, button);
		});
	});

	firstButton = buttons.find(function (button) {
		return !button.disabled;
	});

	if (firstButton) {
		selectOffer(area, content, firstButton);
	} else {
		showEmpty(find(area, ".list-watch"), "시청할 수 있는 OTT 정보가 없습니다.");
	}
}

function getOffers(content, type) {
	return content.offers.filter(function (offer) {
		return offer.type === type;
	});
}

function selectOffer(area, content, selectedButton) {
	var list = find(area, ".list-watch");

	area.querySelectorAll(".btn-offer").forEach(function (button) {
		button.setAttribute("aria-pressed", String(button === selectedButton));
	});

	list.textContent = "";
	getOffers(content, selectedButton.dataset.offer).forEach(function (offer) {
		addItem(list, createWatch(offer));
	});
}

function createWatch(offer) {
	var node = cloneTemplate(".card-watch");
	var isBeforeOpen = offer.openDate !== null && offer.openDate > BASE_DATE;
	var date = "";

	if (isBeforeOpen) {
		date = "공개 예정일 " + formatDate(offer.openDate);
	} else if (offer.endDate) {
		date = "종료 예정일 " + formatDate(offer.endDate);
	}

	find(node, ".img-logo").src = IMAGE_PATH + "platform/icon-platform-" + offer.platform + ".svg";
	find(node, ".text-name").textContent = PLATFORM_NAMES[offer.platform] || offer.platform;
	setText(find(node, ".text-date"), date);
	find(node, ".btn-watch").disabled = isBeforeOpen;
	node.classList.toggle("is-before-open", isBeforeOpen);

	return node;
}

// 미디어: 영상(첫 번째 1개), 스틸컷, 포스터
function fillMedia(page, content) {
	var area = find(page, ".area-media");
	var media = content.media;
	var videoList = find(area, ".list-video");
	var stillList = find(area, ".list-still");
	var posterList = find(area, ".list-poster");
	var lists = [videoList, stillList, posterList];

	media.videos.slice(0, 1).forEach(function (video) {
		var node = cloneTemplate(".card-video");

		find(node, "a").href = video.url;
		find(node, "img").src = getImageUrl("video", video.thumbnail);
		find(node, ".sr-only").textContent = (video.title || content.title + " 영상") + " 재생 (새 창)";
		addItem(videoList, node);
	});

	media.images.forEach(function (image, index) {
		addItem(stillList, createImage("still", image, content.title + " 스틸컷 " + (index + 1)));
	});

	media.posters.forEach(function (image, index) {
		addItem(posterList, createImage("poster", image, content.title + " 포스터 " + (index + 1)));
	});

	lists.forEach(function (list) {
		list.hidden = list.children.length === 0;
	});

	// 보여줄 목록이 하나도 없으면 영역 숨김 (주석 처리한 목록은 제외)
	area.hidden = lists.every(function (list) {
		return list.hidden || list.classList.contains("is-missing");
	});
}

function createImage(folder, image, alt) {
	var node = cloneTemplate(".card-image");
	var img = find(node, "img");

	img.src = getImageUrl(folder, image);
	img.alt = alt;

	return node;
}

// 컬렉션: 컬렉션 데이터가 생기기 전까지 이 작품과 장르(앞 2개)·유형이 같은 작품을 묶어서 표시
function fillCollection(page, content, contents) {
	var area = find(page, ".area-collection");
	var list = find(area, ".list-collection");

	content.genre.slice(0, 2).forEach(function (genre) {
		addCollection(
			list,
			genre + " 작품 모음",
			content,
			contents.filter(function (item) {
				return item.genre.includes(genre);
			})
		);
	});

	addCollection(
		list,
		content.type[0] + " 전체 모음",
		content,
		contents.filter(function (item) {
			return item.type.includes(content.type[0]);
		})
	);

	area.hidden = list.children.length === 0;
}

function addCollection(list, title, content, items) {
	var node = cloneTemplate(".card-collection");
	var workList = find(node, ".list-work");
	var works = items.filter(function (item) {
		return item.id !== content.id;
	});

	// 이 작품 말고 다른 작품이 없으면 카드를 만들지 않음
	if (works.length === 0) {
		return;
	}

	// 대표 이미지: 배경 이미지가 있는 작품 중 카드마다 다른 작품 사용
	var covers = works.filter(function (item) {
		return item.backdrop;
	});
	var cover = covers[list.children.length % covers.length];

	if (cover) {
		find(node, ".img-cover img").src = getImageUrl("still", cover.backdrop);
	} else {
		find(node, ".img-cover img").hidden = true;
	}

	find(node, ".title-collection").textContent = title;
	find(node, ".text-count").textContent = items.length;

	works.slice(0, COLLECTION_WORK_LIMIT).forEach(function (work) {
		addItem(workList, createWork(work));
	});

	addItem(list, node);
}

function createWork(work) {
	var node = cloneTemplate(".card-work");

	find(node, "a").href = "detail.html?id=" + work.id;
	find(node, "img").src = getPosterUrl(work);
	find(node, ".text-name").textContent = work.title;
	setRating(find(node, ".text-rating"), work.rating);

	return node;
}
