/*
 * 관리자 설정
 * - 사이트 설명 글자 수, 스위치 상태 글자(사용함/사용 안 함), 대표 로고 파일 이름 표시
 * - 취소: 처음 값으로 되돌리기 (reset)
 * - 저장: 서버 연결 전이라 필수 입력 확인까지만 동작
 */

var form = document.querySelector(".form-settings");
var descInput = form.querySelector(".input-desc");
var countText = form.querySelector(".count-current");
var switches = form.querySelectorAll(".input-switch");
var fileInput = form.querySelector(".input-file");
var logoImage = form.querySelector(".img-logo");
var logoText = form.querySelector(".text-logo");
var deleteButton = form.querySelector(".btn-delete");

function updateCount() {
	countText.textContent = descInput.value.length;
}

function updateSwitch(input) {
	input.nextElementSibling.textContent = input.checked ? "사용함" : "사용 안 함";
}

// text가 비어 있으면 현재 로고 이미지를, 있으면 이미지 대신 글자를 보여줍니다.
function updateLogo(text) {
	logoImage.classList.toggle("hidden", text !== "");
	logoText.textContent = text;
}

descInput.addEventListener("input", updateCount);

switches.forEach(function (input) {
	input.addEventListener("change", function () {
		updateSwitch(input);
	});
});

fileInput.addEventListener("change", function () {
	if (fileInput.files.length > 0) {
		updateLogo(fileInput.files[0].name);
		deleteButton.disabled = false;
	}
});

deleteButton.addEventListener("click", function () {
	fileInput.value = "";
	updateLogo("등록된 로고 없음");
	deleteButton.disabled = true;
	fileInput.focus(); // 버튼이 비활성화되므로 포커스를 파일 변경으로 이동
});

// reset 이벤트는 값이 되돌아가기 직전에 발생하므로, 되돌아간 뒤 화면 글자를 맞춥니다.
form.addEventListener("reset", function () {
	setTimeout(function () {
		updateCount();
		switches.forEach(updateSwitch);
		updateLogo("");
		deleteButton.disabled = false;
	}, 0);
});

// 저장: 서버 연결 후 저장 요청으로 교체 예정
form.addEventListener("submit", function (event) {
	event.preventDefault();
});

// 새로고침 시 브라우저가 이전 입력값을 남겨 두는 경우를 위해 처음에 한 번 맞춥니다.
updateCount();
switches.forEach(updateSwitch);
