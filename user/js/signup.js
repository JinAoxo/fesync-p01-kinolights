/*
 * 회원가입
 * - 다음 버튼 비활성화: data-required-check 폼에서 필수 항목(required)을 모두 채워야 다음 버튼이 활성화됩니다.
 *   값을 바꿀 때마다 checkValidity()로 다시 확인하므로, 선택을 해제하거나 지우면 다시 비활성화됩니다.
 * - 약관 전체 동의: "모두 동의합니다"를 누르면 아래 항목을 모두 선택·해제하고,
 *   아래 항목을 모두 선택하면 "모두 동의합니다"도 함께 선택됩니다.
 */

document.querySelectorAll("[data-required-check]").forEach(function (form) {
	var submitButton = form.querySelector('button[type="submit"]');
	var agreeAll = form.querySelector("#agree-all");
	var agreeItems = form.querySelectorAll(".list-agree .input-check");

	function updateButton() {
		submitButton.disabled = !form.checkValidity();
	}

	if (agreeAll) {
		agreeAll.addEventListener("change", function () {
			agreeItems.forEach(function (item) {
				item.checked = agreeAll.checked;
			});
		});

		agreeItems.forEach(function (item) {
			item.addEventListener("change", function () {
				agreeAll.checked = form.querySelectorAll(".list-agree .input-check:checked").length === agreeItems.length;
			});
		});
	}

	form.addEventListener("input", updateButton);
	form.addEventListener("change", updateButton);
	updateButton();
});
