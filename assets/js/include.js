/*
 * 퍼블리싱 편의를 위한 공통 레이아웃 로드
 * 서버 기반 레이아웃 적용 시 제거
 *
 * <div data-include="_include/header.html"></div>
 * Live Server처럼 http로 열어야 동작합니다. 파일로 직접 열면 fetch가 차단됩니다.
 * _include 안 링크는 상위 폴더(user, admin) 기준으로 맞춥니다.
 */

document.addEventListener("DOMContentLoaded", function () {
	document.querySelectorAll("[data-include]").forEach(function (element) {
		var includeUrl = new URL(element.dataset.include, window.location.href);

		fetch(includeUrl.href)
			.then(function (response) {
				if (!response.ok) {
					throw new Error(response.status);
				}

				return response.text();
			})
			.then(function (html) {
				var doc = new DOMParser().parseFromString(html, "text/html");
				var baseUrl = /\/_include\//.test(includeUrl.pathname) ? new URL("../", includeUrl) : includeUrl;

				doc.body.querySelectorAll("[href], [src]").forEach(function (node) {
					["href", "src"].forEach(function (attr) {
						var value = node.getAttribute(attr);

						if (!value || value.charAt(0) === "#" || /^[a-z]+:/i.test(value) || value.indexOf("//") === 0) {
							return;
						}

						var resolved = new URL(value, baseUrl);
						node.setAttribute(attr, resolved.pathname + resolved.search + resolved.hash);
					});
				});

				var current = window.location.pathname;
				doc.body.querySelectorAll("a[href]").forEach(function (anchor) {
					if (anchor.getAttribute("href") === current) {
						anchor.setAttribute("aria-current", "page");
						anchor.classList.add("is-active");
					}
				});

				var nodes = Array.prototype.slice.call(doc.body.childNodes);
				element.replaceWith.apply(element, nodes);
			})
			.catch(function (error) {
				console.error("Include Error:", element.dataset.include, error);
			});
	});
});
