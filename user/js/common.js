/*
 * 사용자 공통 스크립트
 * - 팝업(모달) 열기·닫기
 *   열기: data-modal-open="팝업 id" 버튼 / 닫기: data-modal-close 요소, Esc 키, 팝업 안 저장(submit)
 * - 헤더는 include.js로 나중에 불러오므로, 이벤트를 document에 한 번만 등록해서 처리합니다.
 */

var modalOpenButton = null; // 팝업을 연 버튼 (닫은 뒤 포커스를 되돌릴 위치)

function openModal(modal, button) {
	if (!modal) {
		return;
	}

	modalOpenButton = button;
	modal.hidden = false;
	document.body.classList.add("is-modal-open");
	button.setAttribute("aria-expanded", "true");
	modal.querySelector(".modal-content").focus();
}

function closeModal(modal) {
	if (!modal) {
		return;
	}

	modal.hidden = true;
	document.body.classList.remove("is-modal-open");

	if (modalOpenButton) {
		modalOpenButton.setAttribute("aria-expanded", "false");
		modalOpenButton.focus();
		modalOpenButton = null;
	}
}

document.addEventListener("click", function (event) {
	var openButton = event.target.closest("[data-modal-open]");
	var closeButton = event.target.closest("[data-modal-close]");

	if (openButton) {
		openModal(document.getElementById(openButton.dataset.modalOpen), openButton);
	} else if (closeButton) {
		closeModal(closeButton.closest(".modal"));
	}
});

document.addEventListener("keydown", function (event) {
	if (event.key === "Escape") {
		closeModal(document.querySelector(".modal:not([hidden])"));
	}
});

// 저장: 서버 연결 전이라 선택값은 저장하지 않고 팝업만 닫습니다.
document.addEventListener("submit", function (event) {
	var modal = event.target.closest(".modal");

	if (modal) {
		event.preventDefault();
		closeModal(modal);
	}
});
