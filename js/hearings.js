(function () {
  "use strict";
  document.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;
    const timeline = document.getElementById("hearingTimeline");
    if (!timeline) return;
    if (action === "timeline-past") {
      timeline.querySelector(".timeline-item:not(.future)")?.scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (action === "timeline-next") {
      timeline.querySelector(".timeline-item.future")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
}());
