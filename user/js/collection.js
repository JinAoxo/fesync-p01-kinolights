/*
 * 컬렉션 목록 출력
 * - 마크업: collection.html의 숨긴 틀 <div class="wrap-template" hidden> 안 .collection-item을 복제해서 값만 채웁니다.
 * - 데이터: assets/data/collections.json (컬렉션 이름, 작품 번호), assets/data/contents.json (작품 정보)
 *   작품 수는 contentIds의 개수, 대표 이미지는 contentIds 첫 번째 작품의 배경 이미지(backdrop)를 사용합니다.
 * - 카테고리: 사이드바 버튼의 data-collection 값 = collections.json의 category 값
 * Live Server처럼 http로 열어야 동작합니다. 파일로 직접 열면 fetch가 차단됩니다.
 */

// 경로 기준: user/pages/*.html
var COLLECTIONS_DATA_URL = "../../assets/data/collections.json";
var CONTENTS_DATA_URL = "../../assets/data/contents.json";
var STILL_PATH = "../../assets/images/common/still/";

document.addEventListener("DOMContentLoaded", function () {
	var list = document.querySelector(".collection-list ul");
	var buttons = document.querySelectorAll("[data-collection]");

	if (!list) {
		return;
	}

	fetchJson(COLLECTIONS_DATA_URL)
		.then(function (collectionData) {
			return fetchJson(CONTENTS_DATA_URL).then(function (contentData) {
				showCollections(list, collectionData.collections, contentData.contents, "kinolights");

				buttons.forEach(function (button) {
					button.addEventListener("click", function () {
						selectButton(buttons, button);
						showCollections(
							list,
							collectionData.collections,
							contentData.contents,
							button.dataset.collection
						);
					});
				});
			});
		})
		.catch(function (error) {
			console.error("Collection Error:", error);
			showMessage("컬렉션 정보를 불러오지 못했습니다.");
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

// 선택한 카테고리의 컬렉션 출력
function showCollections(list, collections, contents, category) {
	var items = collections.filter(function (collection) {
		return collection.category.includes(category);
	});

	list.textContent = "";
	showMessage(items.length === 0 ? "컬렉션을 준비 중입니다." : "");

	items.forEach(function (collection) {
		list.appendChild(createCard(collection, contents));
	});
}

// 컬렉션 카드: 틀 .collection-item
function createCard(collection, contents) {
	var node = document.querySelector(".wrap-template .collection-item").cloneNode(true);
	var thumbnail = node.querySelector(".collection-thumbnail");
	var works = getWorks(collection.contentIds, contents);

	node.querySelector(".collection-title").textContent = collection.title;
	node.querySelector(".collection-meta span").textContent = works.length + "개";
	node.querySelector(".collection-bookmark").setAttribute("aria-label", collection.title + " 북마크");

	if (works.length > 0 && works[0].backdrop) {
		thumbnail.src = getStillUrl(works[0].backdrop);
		thumbnail.alt = collection.title + " 대표 이미지";
	}

	return node;
}

// 컬렉션에 담긴 작품 목록 (contents.json에 없는 작품 번호는 건너뜀)
function getWorks(contentIds, contents) {
	return contents
		.filter(function (content) {
			return contentIds.includes(content.id);
		})
		.sort(function (a, b) {
			return contentIds.indexOf(a.id) - contentIds.indexOf(b.id);
		});
}

// 배경 이미지 주소: http로 시작하면 그대로, 파일명이면 폴더 경로를 붙임
function getStillUrl(image) {
	return image.startsWith("http") ? image : STILL_PATH + image;
}

// 안내 문구 (컬렉션 없음, 불러오기 실패)
function showMessage(message) {
	document.querySelector(".collection-list .text-empty").textContent = message;
}
