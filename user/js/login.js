/*
 * 로그인
 * - 비밀번호 보기/숨기기: 버튼을 누를 때마다 input type을 password ↔ text로 바꿉니다.
 * - 버튼의 aria-controls 값으로 연결된 비밀번호 입력칸을 찾습니다.
 */

document.querySelectorAll(".btn-password").forEach(function (button) {
	var input = document.getElementById(button.getAttribute("aria-controls"));
	var text = button.querySelector(".sr-only");

	button.addEventListener("click", function () {
		var isHidden = input.type === "password";

		input.type = isHidden ? "text" : "password";
		button.classList.toggle("is-show", isHidden);
		text.textContent = isHidden ? "비밀번호 숨기기" : "비밀번호 보기";
	});
});
